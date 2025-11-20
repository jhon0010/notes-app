package com.ensolvers.notes.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.ensolvers.notes.model.Note;
import com.ensolvers.notes.model.UserAccount;
import com.ensolvers.notes.repository.NoteRepository;

@ExtendWith(MockitoExtension.class)
class NoteServiceTest {

    @Mock
    private NoteRepository noteRepository;

    @InjectMocks
    private NoteService noteService;

    private UserAccount owner;

    @BeforeEach
    void setUp() {
        owner = new UserAccount();
        owner.setId(1L);
        owner.setUsername("owner");
    }

    @Test
    void saveAttachesUserAndInitializesCollections() {
        Note note = new Note();
        note.setTags(null);
        note.setCategories(null);

        when(noteRepository.save(any(Note.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Note saved = noteService.save(note, owner);

        assertThat(saved.getUser()).isEqualTo(owner);
        assertThat(saved.getTags()).isEmpty();
        assertThat(saved.getCategories()).isEmpty();
        verify(noteRepository).save(note);
    }

    @Test
    void addCategoryRejectsDifferentOwner() {
        Note note = new Note();
        note.setUser(owner);

        when(noteRepository.findById(42L)).thenReturn(Optional.of(note));

        UserAccount other = new UserAccount();
        other.setId(99L);

        assertThrows(IllegalArgumentException.class, () -> noteService.addCategory(42L, "work", other));
    }

    @Test
    void addCategoryPersistsNewValue() {
        Note note = new Note();
        note.setUser(owner);
        note.setCategories(new ArrayList<>());

        when(noteRepository.findById(42L)).thenReturn(Optional.of(note));
        when(noteRepository.save(any(Note.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Note updated = noteService.addCategory(42L, "Work", owner);

        assertThat(updated.getCategories()).containsExactly("Work");
    }
}
