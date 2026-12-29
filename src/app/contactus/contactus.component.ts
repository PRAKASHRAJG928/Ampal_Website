import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-contactus',
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.scss'
})
export class ContactusComponent {
  readonly contactForm: FormGroup;
  isSubmitting = false;
  submitted = false;
  submitSuccess = false;
  submitError = '';

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly http: HttpClient,
    private readonly title: Title,
    private readonly meta: Meta
  ) {
    this.contactForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s().-]{7,20}$/)]],
      company: ['', Validators.maxLength(120)],
      subject: ['', [Validators.required, Validators.maxLength(150)]],
      message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
      website: ['']
    });
  }

  ngOnInit(): void {
    this.title.setTitle('Contact AMPAL | Commercial Freezer Enquiries');
    this.meta.updateTag({
      name: 'description',
      content: 'Contact AMPAL for commercial refrigeration solutions, product enquiries and business support. Visit our facility in Seerapalayam, Tamil Nadu, or contact our sales team.'
    });
  }

  showError(controlName: string): boolean {
    const control = this.contactForm.get(controlName);
    return !!control && control.invalid && (control.touched || this.submitted);
  }

  onSubmit(): void {
    this.submitSuccess = false;
    this.submitError = '';
    this.submitted = true;

    if (this.contactForm.invalid || this.isSubmitting) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.http.post<{ message: string }>('/api/contact', this.contactForm.getRawValue()).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.submitted = false;
        this.contactForm.reset({
          name: '',
          email: '',
          phone: '',
          company: '',
          subject: '',
          message: '',
          website: ''
        });
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.submitError = this.getSubmitError(error);
      }
    });
  }

  private getSubmitError(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'We could not reach the enquiry service. Please email sk@ampalindia.com or call +91 72000 15145.';
    }

    if (error.status === 429) {
      const message = error.error && typeof error.error.message === 'string'
        ? error.error.message
        : '';
      return message || 'Too many requests were received. Please wait a little and try again.';
    }

    const message = error.error && typeof error.error.message === 'string'
      ? error.error.message
      : '';

    return message || 'Your enquiry could not be sent. Please email sk@ampalindia.com or call +91 72000 15145.';
  }
}
