package com.blogsphere;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(uniqueConstraints = @UniqueConstraint(columnNames = {"followerId", "followingId"}))
public class Follow {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    Long followerId;
    Long followingId;
    Instant createdAt = Instant.now();
}
