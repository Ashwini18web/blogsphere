package com.blogsphere;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    @EntityGraph(attributePaths = "author")
    List<Comment> findByArticleIdOrderByCreatedAtDesc(Long articleId);
    @Query("select c from Comment c join fetch c.author join fetch c.article a where a.author.id = :uid and c.author.id <> :uid order by c.createdAt desc")
    List<Comment> forAuthor(@Param("uid") Long uid, Pageable p);
    long countByArticleId(Long articleId);
    void deleteByArticleId(Long articleId);
}
