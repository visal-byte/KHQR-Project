package com.bokong.khqr.khqrpos.repository;

import com.bokong.khqr.khqrpos.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByMd5Hash(String md5Hash);
}