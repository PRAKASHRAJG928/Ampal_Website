import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ContactusComponent } from './contactus.component';

describe('ContactusComponent', () => {
  let component: ContactusComponent;
  let fixture: ComponentFixture<ContactusComponent>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactusComponent],
      imports: [CommonModule, HttpClientTestingModule, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactusComponent);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('marks invalid fields and does not send an incomplete enquiry', () => {
    component.onSubmit();

    expect(component.contactForm.invalid).toBeTrue();
    expect(component.contactForm.get('name')?.touched).toBeTrue();
    expect(component.isSubmitting).toBeFalse();
  });

  it('reports success only after the backend accepts the enquiry', () => {
    component.contactForm.setValue({
      name: 'Taylor Example',
      email: 'taylor@example.com',
      phone: '+91 98765 43210',
      company: 'Example Foods',
      subject: 'Commercial freezer enquiry',
      message: 'Please share information about your hard top freezers.',
      website: ''
    });

    component.onSubmit();
    const request = httpTesting.expectOne('/api/contact');

    expect(component.submitSuccess).toBeFalse();
    expect(request.request.method).toBe('POST');
    request.flush({ message: 'Enquiry accepted for delivery.' });

    expect(component.submitSuccess).toBeTrue();
    expect(component.contactForm.get('name')?.value).toBe('');
  });

  it('shows a delivery error when the backend rejects the enquiry', () => {
    component.contactForm.setValue({
      name: 'Taylor Example',
      email: 'taylor@example.com',
      phone: '+91 98765 43210',
      company: '',
      subject: 'Commercial freezer enquiry',
      message: 'Please share information about your hard top freezers.',
      website: ''
    });

    component.onSubmit();
    httpTesting.expectOne('/api/contact').flush(
      { message: 'The enquiry service is temporarily unavailable.' },
      { status: 503, statusText: 'Service Unavailable' }
    );

    expect(component.submitSuccess).toBeFalse();
    expect(component.submitError).toContain('temporarily unavailable');
  });

  it('shows the backend retry message when the enquiry is rate limited', () => {
    component.contactForm.setValue({
      name: 'Taylor Example',
      email: 'taylor@example.com',
      phone: '+91 98765 43210',
      company: '',
      subject: 'Commercial freezer enquiry',
      message: 'Please share information about your hard top freezers.',
      website: ''
    });

    component.onSubmit();
    httpTesting.expectOne('/api/contact').flush(
      { message: 'Please wait a moment before sending another enquiry.' },
      { status: 429, statusText: 'Too Many Requests' }
    );

    expect(component.submitError).toBe('Please wait a moment before sending another enquiry.');
  });
});
