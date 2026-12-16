package com.blogsphere;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FollowRepository extends JpaRepository<Follow, Long> {
    boolean existsByFollowerIdAndFollowingId(Long followerId, Long followingId);
    void deleteByFollowerIdAndFollowingId(Long followerId, Long followingId);
    long countByFollowingId(Long id);
    long countByFollowerId(Long id);
    List<Follow> findTop30ByFollowingIdOrderByCreatedAtDesc(Long id);
}
