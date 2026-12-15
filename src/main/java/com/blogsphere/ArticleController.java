package com.blogsphere;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.*;

@RestController @RequestMapping("/api/articles")
public class ArticleController {
    record Input(@NotBlank String title, @Size(max = 500) String description, String category, String tags, Integer readTime, String cover, @NotBlank String html) {}
    record Text(@NotBlank @Size(max = 1000) String text) {}
    record View(Long id, String title, String description, String category, String tags, int readTime, String cover, String html,
                Long authorId, String author, String authorName, long comments, Instant createdAt) {}
    record CommentView(Long id, String text, String author, String authorName, Instant createdAt) {
        static CommentView of(Comment c) { return new CommentView(c.id, c.text, c.author.username, c.author.name, c.createdAt); }
    }

    private final ArticleRepository articles; private final CommentRepository comments; private final UserRepository users;
    ArticleController(ArticleRepository a, CommentRepository c, UserRepository u) { articles = a; comments = c; users = u; }

    @GetMapping
    public List<View> list(@RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        var p = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by("createdAt").descending());
        return articles.findByTitleContainingIgnoreCase(q, p).map(a -> view(a, false)).getContent();
    }

    @GetMapping("/{id}") @Transactional(readOnly = true)
    public View one(@PathVariable Long id) { return view(find(id), true); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Transactional
    public View create(@Valid @RequestBody Input in, Authentication auth) {
        Article a = new Article(); a.author = user(auth);
        return view(articles.save(fill(a, in)), true);
    }

    @PutMapping("/{id}") @Transactional
    public View update(@PathVariable Long id, @Valid @RequestBody Input in, Authentication auth) { return view(fill(own(id, auth), in), true); }

    @DeleteMapping("/{id}") @Transactional
    public void delete(@PathVariable Long id, Authentication auth) {
        Article a = own(id, auth);
        comments.deleteByArticleId(id);
        articles.delete(a);
    }

    @GetMapping("/{id}/comments")
    public List<CommentView> comments(@PathVariable Long id) {
        return comments.findByArticleIdOrderByCreatedAtDesc(id).stream().map(CommentView::of).toList();
    }

    @PostMapping("/{id}/comments") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public CommentView comment(@PathVariable Long id, @Valid @RequestBody Text t, Authentication auth) {
        Comment c = new Comment(); c.article = find(id); c.author = user(auth); c.text = t.text();
        return CommentView.of(comments.save(c));
    }

    private View view(Article a, boolean withHtml) {
        return new View(a.id, a.title, a.description, a.category, a.tags, a.readTime, a.cover, withHtml ? a.html : null,
            a.author.id, a.author.username, a.author.name, comments.countByArticleId(a.id), a.createdAt);
    }

    private Article fill(Article a, Input in) {
        a.title = in.title().trim(); a.description = in.description(); a.category = in.category(); a.tags = in.tags(); a.readTime = in.readTime() == null ? 1 : Math.max(1, in.readTime()); a.cover = in.cover();
        a.html = Jsoup.clean(in.html(), Safelist.relaxed().addProtocols("img", "src", "data")); // blocks stored XSS
        return a;
    }
    private Article find(Long id) { return articles.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)); }
    private User user(Authentication auth) { return users.findByUsernameOrEmail(auth.getName(), auth.getName()).orElseThrow(); }
    private Article own(Long id, Authentication auth) {
        Article a = find(id);
        if (!a.author.username.equals(auth.getName())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return a;
    }
}
