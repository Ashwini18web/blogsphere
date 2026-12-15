package com.blogsphere;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController @RequestMapping("/api/auth")
public class AuthController {
    record Register(@NotBlank String name, @NotBlank String username, @NotBlank @Email String email, @Size(min = 8, max = 72) String password) {}
    record Login(@NotBlank String id, @NotBlank String password) {}

    private final UserRepository users; private final PasswordEncoder encoder; private final AuthenticationManager manager;
    AuthController(UserRepository u, PasswordEncoder e, AuthenticationManager m) { users = u; encoder = e; manager = m; }

    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody Register r) {
        if (users.existsByUsername(r.username()) || users.existsByEmail(r.email()))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        User u = new User();
        u.name = r.name(); u.username = r.username(); u.email = r.email(); u.passwordHash = encoder.encode(r.password());
        users.save(u);
        return Map.of("username", u.username);
    }

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody Login l, HttpServletRequest req) {
        Authentication auth;
        try { auth = manager.authenticate(new UsernamePasswordAuthenticationToken(l.id(), l.password())); }
        catch (org.springframework.security.core.AuthenticationException e) { throw new ResponseStatusException(HttpStatus.UNAUTHORIZED); }
        var ctx = SecurityContextHolder.createEmptyContext();
        ctx.setAuthentication(auth);
        req.getSession(true);
        req.changeSessionId();
        req.getSession().setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, ctx);
        return Map.of("username", auth.getName());
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest req) { if (req.getSession(false) != null) req.getSession().invalidate(); }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        User u = users.findByUsernameOrEmail(auth.getName(), auth.getName()).orElseThrow();
        return Map.of("id", u.id, "username", u.username, "name", u.name);
    }
}
