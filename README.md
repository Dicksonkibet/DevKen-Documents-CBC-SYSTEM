# Student Enrollment – Angular Multi-Step Component Suite

## File Structure
```
student-enrollment/
├── student-enrollment.component.html      ← Shell layout (sidebar + main)
├── student-enrollment.component.ts        ← Orchestrator: state, navigation, API calls
├── student-enrollment.component.scss      ← Full shell styles + shared tokens
│
├── steps/
│   ├── shared-step.scss                   ← Imported by ALL step sub-components
│   │
│   ├── student-personal-info/
│   │   ├── student-personal-info.component.html
│   │   └── student-personal-info.component.ts
│   │
│   ├── student-location/
│   │   ├── student-location.component.html
│   │   └── student-location.component.ts
│   │
│   ├── student-academic/
│   │   ├── student-academic.component.html
│   │   └── student-academic.component.ts
│   │
│   ├── student-medical/
│   │   ├── student-medical.component.html
│   │   └── student-medical.component.ts
│   │
│   ├── student-guardians/
│   │   ├── student-guardians.component.html
│   │   └── student-guardians.component.ts
│   │
│   └── student-review/
│       ├── student-review.component.html
│       └── student-review.component.ts
│
├── core/
│   └── student.service.ts                 ← Wires to your API endpoints
│
└── PREVIEW.html                           ← Static HTML preview (no build needed)
```

## How the wiring works

### Parent → Child  (Input bindings)
Each step sub-component receives `[formData]` which pre-fills its reactive form
when editing an existing student or resuming a draft.

```html
<app-student-personal-info
  [formData]="formSections.personal"   <!-- injects saved values -->
  (formChanged)="onSectionChanged('personal', $event)"
  (formValid)="onSectionValidChanged('personal', $event)">
</app-student-personal-info>
```

### Child → Parent  (Output events)
- `formChanged` – fired on every keystroke; parent stores the partial payload
- `formValid`   – fired when validation state changes; parent uses this to
                  enable/disable the "Save & Continue" button

### Save-as-you-go flow
1. User fills Step N and clicks "Save & Continue"
2. Parent calls `saveCurrentSection()` → POST/PUT to API
3. On success, step N is added to `completedSteps` Set
4. Draft also persisted to `localStorage` (survives page refresh)
5. User may close the browser and resume later — draft is rehydrated on init

### Editing an existing student
Route: `/academic/students/:id/edit`
- Parent fetches student → maps flat DTO to `formSections` segments
- All 5 content steps are pre-marked complete in `completedSteps`
- User can jump to any section via the sidebar

### Review step
- Reads from `formSections` (no form, display-only)
- Each card has an "Edit" button that emits `editSection(index)` back to parent
- Completion progress bar shown
- Submit button only enabled when all 5 content steps are complete

## Routing setup
```ts
// app.routes.ts
{
  path: 'academic/students/new',     component: StudentEnrollmentComponent,
},
{
  path: 'academic/students/:id/edit', component: StudentEnrollmentComponent,
}
```

## API endpoints used
| Method | URL | Purpose |
|--------|-----|---------|
| POST   | /api/academic/students | Create on Step 1 save |
| PUT    | /api/academic/students/:id | Update on subsequent steps |
| GET    | /api/academic/students/:id | Load for edit mode |
| GET    | /api/administration/schools | School selector |
| GET    | /api/academic/classes | Class selector |
| GET    | /api/academic/academic-years | Year selector |

## Design decisions
- **No modals** – all sections render in-place using `*ngIf` on `currentStep`
- **Isolated sub-components** – each step is fully standalone with its own
  ReactiveForm; parent never touches form internals directly
- **Draft persistence** – `localStorage` key `student_enrollment_draft` stores
  current section data + completed step set + current step index
- **Partial saves** – each step saves independently; student record is created
  on the first step save and updated on subsequent steps
- **Sidebar navigation** – completed steps are clickable; locked steps require
  the previous step to be completed first
