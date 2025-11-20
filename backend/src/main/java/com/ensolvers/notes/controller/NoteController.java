package com.ensolvers.notes.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ensolvers.notes.dto.ArchiveNoteRequest;
import com.ensolvers.notes.dto.CategoryRequest;
import com.ensolvers.notes.dto.NoteDTO;
import com.ensolvers.notes.model.Note;
import com.ensolvers.notes.model.UserAccount;
import com.ensolvers.notes.service.AuthService;
import com.ensolvers.notes.service.NoteService;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "http://localhost:5173")
public class NoteController {

    private final NoteService noteService;
    private final AuthService authService;

    public NoteController(NoteService noteService, AuthService authService) {
        this.noteService = noteService;
        this.authService = authService;
    }

    @GetMapping
    public List<Note> list(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(defaultValue = "false", name = "archived") boolean archived,
            @RequestParam(required = false, name = "category") String category) {
        UserAccount user = authService.authenticate(authorization);
        return noteService.findAll(user, archived, category);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Note create(@RequestHeader(value = "Authorization", required = false) String authorization, @RequestBody Note note) {
        UserAccount user = authService.authenticate(authorization);
        return noteService.save(note, user);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable("id") Long id,
            @RequestBody NoteDTO noteDto) {
        UserAccount user = authService.authenticate(authorization);
        return ResponseEntity.ok(noteService.update(id, noteDto, user));
    }

    @PatchMapping("/{id}/archive")
    public ResponseEntity<Note> toggleArchive(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable("id") Long id,
            @RequestBody ArchiveNoteRequest request) {
        UserAccount user = authService.authenticate(authorization);
        return ResponseEntity.ok(noteService.toggleArchive(id, request.isArchived(), user));
    }

    @PostMapping("/{id}/categories")
    public ResponseEntity<Note> addCategory(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable("id") Long id,
            @RequestBody CategoryRequest request) {
        UserAccount user = authService.authenticate(authorization);
        return ResponseEntity.ok(noteService.addCategory(id, request.getCategory(), user));
    }

    @DeleteMapping("/{id}/categories")
    public ResponseEntity<Note> removeCategory(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable("id") Long id,
            @RequestParam String category) {
        UserAccount user = authService.authenticate(authorization);
        return ResponseEntity.ok(noteService.removeCategory(id, category, user));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable("id") Long id) {
        UserAccount user = authService.authenticate(authorization);
        noteService.delete(id, user);
    }
}
