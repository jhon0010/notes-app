package com.ensolvers.notes.dto;

import java.util.ArrayList;
import java.util.List;

import lombok.Data;

@Data
public class NoteDTO {
    private String title;
    private String content;
    private boolean archived;
    private List<String> tags = new ArrayList<>();
}
