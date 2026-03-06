package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, UUID> {

    List<ServiceCategory> findByParentCategoryIsNull();
    List<ServiceCategory> findByParentCategoryId(UUID parentId);
}
