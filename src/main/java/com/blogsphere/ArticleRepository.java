package com.blogsphere;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface ArticleRepository extends JpaRepository<Article, Long> {
    @EntityGraph(attributePaths = "author")
    Page<Article> findByTitleContainingIgnoreCase(String q, Pageable p);
    long countByAuthorId(Long authorId);
}
