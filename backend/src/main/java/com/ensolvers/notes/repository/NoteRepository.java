package com.ensolvers.notes.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.ensolvers.notes.model.Note;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByUserIdAndArchived(Long userId, boolean archived);

    @Query("SELECT DISTINCT n FROM Note n JOIN n.categories cat WHERE n.archived = :archived AND n.user.id = :userId AND lower(cat) = lower(:category)")
    List<Note> findByArchivedAndCategoryAndUserId(
            @Param("archived") boolean archived,
            @Param("category") String category,
            @Param("userId") Long userId);
}
