package com.ensolvers.notes.service;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ensolvers.notes.dto.NoteDTO;
import com.ensolvers.notes.model.Note;
import com.ensolvers.notes.model.UserAccount;
import com.ensolvers.notes.repository.NoteRepository;

@Service
public class NoteService {

    private final NoteRepository repository;

    public NoteService(NoteRepository repository) {
        this.repository = repository;
    }

    public List<Note> findAll(UserAccount user, boolean archived, String category) {
        if (category == null || category.isBlank()) {
            return repository.findByUserIdAndArchived(user.getId(), archived);
        }
        return repository.findByArchivedAndCategoryAndUserId(archived, category.trim(), user.getId());
    }

    @Transactional
    public Note save(Note note, UserAccount user) {
        note.setUser(user);
        if (note.getTags() == null) {
            note.setTags(new ArrayList<>());
        }
        if (note.getCategories() == null) {
            note.setCategories(new ArrayList<>());
        }
        note.setUpdatedAt(OffsetDateTime.now());
        return repository.save(note);
    }

    @Transactional
    public Note update(Long id, NoteDTO noteDto, UserAccount user) {
        Note note = requireOwnedNote(id, user);
        note.setTitle(noteDto.getTitle());
        note.setContent(noteDto.getContent());
        note.setTags(noteDto.getTags());
        note.setUpdatedAt(OffsetDateTime.now());
        return repository.save(note);
    }

    @Transactional
    public void delete(Long id, UserAccount user) {
        Note note = requireOwnedNote(id, user);
        repository.delete(note);
    }

    @Transactional
    public Note toggleArchive(Long id, boolean archived, UserAccount user) {
        Note note = requireOwnedNote(id, user);
        note.setArchived(archived);
        note.setUpdatedAt(OffsetDateTime.now());
        return repository.save(note);
    }

    @Transactional
    public Note addCategory(Long id, String category, UserAccount user) {
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category cannot be blank");
        }
        Note note = requireOwnedNote(id, user);
        String normalized = category.trim();
        if (!note.getCategories().contains(normalized)) {
            note.getCategories().add(normalized);
        }
        note.setUpdatedAt(OffsetDateTime.now());
        return repository.save(note);
    }

    @Transactional
    public Note removeCategory(Long id, String category, UserAccount user) {
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category cannot be blank");
        }
        Note note = requireOwnedNote(id, user);
        String normalized = category.trim();
        note.getCategories().removeIf(current -> current.equalsIgnoreCase(normalized));
        note.setUpdatedAt(OffsetDateTime.now());
        return repository.save(note);
    }

    private Note requireOwnedNote(Long id, UserAccount user) {
        Note note = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Note not found"));
        if (!note.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Note not found");
        }
        return note;
    }
}
