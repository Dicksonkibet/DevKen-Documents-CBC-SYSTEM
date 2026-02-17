import { Component, Inject, OnInit, ViewChild, TemplateRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

// Import reusable form dialog component
import { 
  FormDialogComponent, 
  DialogHeader, 
  DialogTab, 
  PhotoUploadConfig, 
  DialogFooter 
} from 'app/shared/form-dialog/form-dialog.component';

export interface Student {
  id?: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
  gender: number;
  dateOfBirth: Date;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  currentClass: string;
  stream: string;
  isActive: boolean;
  photoUrl?: string;
}

export interface CreateEditStudentDialogData {
  mode: 'create' | 'edit';
  student?: Student;
}

/**
 * Example Student Dialog using Reusable Form Dialog Component
 * 
 * This demonstrates how to use the FormDialogComponent for a different entity.
 * Same pattern can be used for: Courses, Employees, Parents, etc.
 */
@Component({
  selector: 'app-create-edit-student-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatSlideToggleModule,
    // Reusable form dialog
    FormDialogComponent,
  ],
  template: `
    <app-form-dialog
      [header]="dialogHeader"
      [tabs]="dialogTabs"
      [form]="form"
      [activeTab]="activeTab"
      [photoConfig]="photoConfig"
      [footer]="footerConfig"
      [tabTemplates]="tabTemplates"
      [formSubmitted]="formSubmitted"
      (tabChange)="onTabChange($event)"
      (cancel)="onCancel()"
      (submit)="onSubmit()">
    </app-form-dialog>

    <!-- Personal Tab -->
    <ng-template #personalTab>
      <mat-form-field class="w-full" appearance="outline">
        <mat-label>First Name <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">person</mat-icon>
        <input matInput formControlName="firstName" placeholder="e.g. John" />
        <mat-error *ngIf="form.get('firstName')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Last Name <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">person</mat-icon>
        <input matInput formControlName="lastName" placeholder="e.g. Doe" />
        <mat-error *ngIf="form.get('lastName')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Admission Number <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">tag</mat-icon>
        <input matInput formControlName="admissionNumber" placeholder="e.g. STD-2024-001" />
        <mat-error *ngIf="form.get('admissionNumber')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Gender <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">wc</mat-icon>
        <mat-select formControlName="gender">
          <mat-option [value]="0">Male</mat-option>
          <mat-option [value]="1">Female</mat-option>
          <mat-option [value]="2">Other</mat-option>
        </mat-select>
        <mat-error *ngIf="form.get('gender')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full md:col-span-2" appearance="outline">
        <mat-label>Date of Birth <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">cake</mat-icon>
        <input matInput [matDatepicker]="dobPicker" formControlName="dateOfBirth" />
        <mat-datepicker-toggle matIconSuffix [for]="dobPicker"></mat-datepicker-toggle>
        <mat-datepicker #dobPicker></mat-datepicker>
        <mat-error *ngIf="form.get('dateOfBirth')?.hasError('required')">Required</mat-error>
      </mat-form-field>
    </ng-template>

    <!-- Guardian Tab -->
    <ng-template #guardianTab>
      <mat-form-field class="w-full md:col-span-2" appearance="outline">
        <mat-label>Guardian Name <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">family_restroom</mat-icon>
        <input matInput formControlName="guardianName" placeholder="Parent/Guardian full name" />
        <mat-error *ngIf="form.get('guardianName')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Guardian Phone <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">phone</mat-icon>
        <input matInput formControlName="guardianPhone" placeholder="+254 7XX XXX XXX" />
        <mat-error *ngIf="form.get('guardianPhone')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Guardian Email</mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">email</mat-icon>
        <input matInput type="email" formControlName="guardianEmail" placeholder="guardian@email.com" />
        <mat-error *ngIf="form.get('guardianEmail')?.hasError('email')">Enter a valid email</mat-error>
      </mat-form-field>
    </ng-template>

    <!-- Academic Tab -->
    <ng-template #academicTab>
      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Class/Form <span class="text-red-500">*</span></mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">school</mat-icon>
        <mat-select formControlName="currentClass">
          <mat-option value="Form 1">Form 1</mat-option>
          <mat-option value="Form 2">Form 2</mat-option>
          <mat-option value="Form 3">Form 3</mat-option>
          <mat-option value="Form 4">Form 4</mat-option>
        </mat-select>
        <mat-error *ngIf="form.get('currentClass')?.hasError('required')">Required</mat-error>
      </mat-form-field>

      <mat-form-field class="w-full" appearance="outline">
        <mat-label>Stream</mat-label>
        <mat-icon matPrefix class="icon-size-5 mr-2 text-gray-400">group</mat-icon>
        <mat-select formControlName="stream">
          <mat-option value="A">Stream A</mat-option>
          <mat-option value="B">Stream B</mat-option>
          <mat-option value="C">Stream C</mat-option>
        </mat-select>
      </mat-form-field>

      <div class="md:col-span-2 flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <mat-slide-toggle formControlName="isActive" color="primary"></mat-slide-toggle>
        <div>
          <p class="text-sm font-semibold text-gray-700 dark:text-gray-300">Active Status</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">Student is currently enrolled</p>
        </div>
      </div>
    </ng-template>
  `,
})
export class CreateEditStudentDialogComponent implements OnInit {
  @ViewChild('personalTab') personalTabTemplate!: TemplateRef<any>;
  @ViewChild('guardianTab') guardianTabTemplate!: TemplateRef<any>;
  @ViewChild('academicTab') academicTabTemplate!: TemplateRef<any>;

  form!: FormGroup;
  formSubmitted = false;
  activeTab = 0;
  
  photoPreview: string | null = null;
  selectedPhotoFile: File | null = null;

  // ── Dialog Configuration ─────────────────────────────────────────────────────
  dialogHeader!: DialogHeader;
  dialogTabs: DialogTab[] = [
    { 
      id: 'personal', 
      label: 'Personal', 
      icon: 'person',
      fields: ['firstName', 'lastName', 'admissionNumber', 'gender', 'dateOfBirth']
    },
    { 
      id: 'guardian', 
      label: 'Guardian', 
      icon: 'family_restroom',
      fields: ['guardianName', 'guardianPhone']
    },
    { 
      id: 'academic', 
      label: 'Academic', 
      icon: 'school',
      fields: ['currentClass']
    },
  ];

  photoConfig!: PhotoUploadConfig;
  footerConfig!: DialogFooter;
  tabTemplates: { [key: string]: TemplateRef<any> } = {};

  get isEditMode(): boolean {
    return this.data.mode === 'edit';
  }

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateEditStudentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateEditStudentDialogData,
  ) {}

  ngOnInit(): void {
    this._buildForm();
    this._configureDialog();

    if (this.isEditMode && this.data.student) {
      this._patchForm(this.data.student);
    }
  }

  ngAfterViewInit(): void {
    this.tabTemplates = {
      'personal': this.personalTabTemplate,
      'guardian': this.guardianTabTemplate,
      'academic': this.academicTabTemplate,
    };
  }

  private _configureDialog(): void {
    this.dialogHeader = {
      title: this.isEditMode ? 'Edit Student' : 'Add New Student',
      subtitle: this.isEditMode ? 'Update student information' : 'Fill in student details',
      icon: this.isEditMode ? 'edit' : 'person_add',
      gradient: 'bg-gradient-to-r from-blue-700 via-cyan-700 to-teal-700',
    };

    this.photoConfig = {
      enabled: true,
      photoUrl: this.form.get('photoUrl')?.value,
      preview: this.photoPreview,
      label: 'Student Photo',
      description: 'JPEG, PNG or WebP · Max 5 MB',
      buttonText: this.isEditMode ? 'Change Photo' : 'Upload Photo',
      onChange: (file) => this.onPhotoSelected(file),
      onRemove: () => this.removePhoto(),
    };

    this.footerConfig = {
      cancelText: 'Cancel',
      submitText: this.isEditMode ? 'Save Changes' : 'Add Student',
      submitIcon: this.isEditMode ? 'save' : 'add',
      loading: false,
      loadingText: 'Saving...',
      showError: true,
    };
  }

  private _buildForm(): void {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      admissionNumber: ['', [Validators.required, Validators.maxLength(50)]],
      gender: [null, [Validators.required]],
      dateOfBirth: [null, [Validators.required]],
      guardianName: ['', [Validators.required, Validators.maxLength(200)]],
      guardianPhone: ['', [Validators.required, Validators.maxLength(100)]],
      guardianEmail: ['', [Validators.email, Validators.maxLength(100)]],
      currentClass: ['', [Validators.required]],
      stream: [''],
      isActive: [true],
      photoUrl: [''],
    });
  }

  private _patchForm(student: Student): void {
    this.form.patchValue(student);
    
    if (student.photoUrl) {
      this.photoConfig = {
        ...this.photoConfig,
        photoUrl: student.photoUrl,
      };
    }
  }

  onPhotoSelected(file: File): void {
    this.selectedPhotoFile = file;

    const reader = new FileReader();
    reader.onload = () => { 
      this.photoPreview = reader.result as string;
      this.photoConfig = {
        ...this.photoConfig,
        preview: this.photoPreview,
      };
    };
    reader.readAsDataURL(file);
  }

  removePhoto(): void {
    this.photoPreview = null;
    this.selectedPhotoFile = null;
    this.form.patchValue({ photoUrl: '' });
    
    this.photoConfig = {
      ...this.photoConfig,
      photoUrl: '',
      preview: null,
    };
  }

  onTabChange(tabIndex: number): void {
    this.activeTab = tabIndex;
  }

  onSubmit(): void {
    this.formSubmitted = true;
    
    if (this.form.invalid) {
      // Jump to first tab with errors
      for (let i = 0; i < this.dialogTabs.length; i++) {
        const tab = this.dialogTabs[i];
        if (tab.fields && tab.fields.some(field => this.form.get(field)?.invalid)) {
          this.activeTab = i;
          break;
        }
      }
      return;
    }

    const result = {
      formData: this.form.value,
      photoFile: this.selectedPhotoFile,
    };

    this.dialogRef.close(result);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
