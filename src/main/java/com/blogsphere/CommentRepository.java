package com.blogsphere;
import org.springframework.data.jpa.repository.*;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    @EntityGraph(attributePaths = "author")
    List<Comment> findByArticleIdOrderByCreatedAtDesc(Long articleId);
    long countByArticleId(Long articleId);
    void deleteByArticleId(Long articleId);
}
