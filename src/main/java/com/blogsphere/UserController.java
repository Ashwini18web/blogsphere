package com.blogsphere;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
public class UserController {
    record Profile(@NotBlank @Size(max = 60) String name, @Size(max = 500) String bio, @Size(max = 400000) String avatar) {}

    private final UserRepository users; private final ArticleRepository articles;
    private final FollowRepository follows; private final CommentRepository comments;
    UserController(UserRepository u, ArticleRepository a, FollowRepository f, CommentRepository c) { users = u; articles = a; follows = f; comments = c; }

    /** Public profile of any writer. */
    @GetMapping("/api/users/{id}")
    public Map<String, Object> get(@PathVariable Long id, Authentication auth) {
        User u = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        boolean followed = auth != null && users.findByUsernameOrEmail(auth.getName(), auth.getName())
            .map(me -> follows.existsByFollowerIdAndFollowingId(me.id, id)).orElse(false);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.id); m.put("username", u.username); m.put("name", u.name);
        m.put("bio", u.bio == null ? "" : u.bio); m.put("avatar", u.avatar); m.put("joined", u.joined);
        m.put("followers", follows.countByFollowingId(id)); m.put("following", follows.countByFollowerId(id));
        m.put("articles", articles.countByAuthorId(id)); m.put("followedByMe", followed);
        return m;
    }

    /** The logged-in user edits their own name, bio and profile photo. */
    @PutMapping("/api/users/me") @Transactional
    public Map<String, Object> update(@Valid @RequestBody Profile p, Authentication auth) {
        User u = me(auth);
        u.name = p.name().trim();
        u.bio = p.bio();
        if (p.avatar() != null) {
            if (!p.avatar().isBlank() && !p.avatar().startsWith("data:image/")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            u.avatar = p.avatar().isBlank() ? null : p.avatar();
        }
        return Map.of("id", u.id);
    }

    /** Follow or unfollow (toggle). */
    @PostMapping("/api/users/{id}/follow") @Transactional
    public Map<String, Object> follow(@PathVariable Long id, Authentication auth) {
        User me = me(auth);
        if (me.id.equals(id) || !users.existsById(id)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        boolean on;
        if (follows.existsByFollowerIdAndFollowingId(me.id, id)) { follows.deleteByFollowerIdAndFollowingId(me.id, id); on = false; }
        else { Follow f = new Follow(); f.followerId = me.id; f.followingId = id; follows.save(f); on = true; }
        return Map.of("following", on, "followers", follows.countByFollowingId(id));
    }

    /** Comments on my articles and new followers, newest first. */
    @GetMapping("/api/notifications") @Transactional(readOnly = true)
    public List<Map<String, Object>> notifications(Authentication auth) {
        User me = me(auth);
        List<Map<String, Object>> out = new ArrayList<>();
        for (Comment c : comments.forAuthor(me.id, PageRequest.of(0, 30)))
            out.add(note(1_000_000L + c.id, "comment", c.author.name + " commented on \"" + c.article.title + "\"",
                "blog-details.html?id=" + (1000 + c.article.id), c.createdAt.toEpochMilli()));
        for (Follow f : follows.findTop30ByFollowingIdOrderByCreatedAtDesc(me.id)) {
            String name = users.findById(f.followerId).map(x -> x.name).orElse("Someone");
            out.add(note(2_000_000L + f.id, "follow", name + " started following you",
                "author-profile.html?id=" + (1000 + f.followerId), f.createdAt.toEpochMilli()));
        }
        out.sort((a, b) -> Long.compare((Long) b.get("ts"), (Long) a.get("ts")));
        return out;
    }

    private Map<String, Object> note(long id, String type, String text, String link, long ts) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id); m.put("type", type); m.put("text", text); m.put("link", link); m.put("ts", ts);
        return m;
    }
    private User me(Authentication auth) { return users.findByUsernameOrEmail(auth.getName(), auth.getName()).orElseThrow(); }
}
