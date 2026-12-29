import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent {

  productForm: FormGroup;
  selectedFile: File | null = null;

  // Multiple files
  mainImages: File[] = [];
  sideImages: File[] = [];
  otherImages: File[] = [];

  constructor(private fb: FormBuilder, private http: HttpClient) {
  this.productForm = this.fb.group({
  name: ['', Validators.required],
  description: ['', Validators.required],
  type: ['', Validators.required],
  category: ['', Validators.required],
  subCategory: ['', Validators.required],
  capacity: ['', Validators.required],
  mrp: [0, Validators.required],
  price: [0, Validators.required],
  discountActive: [false, Validators.required]
    });
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  onMainImagesChange(event: any) {
    this.mainImages = Array.from(event.target.files);
  }

  onSideImagesChange(event: any) {
    this.sideImages = Array.from(event.target.files);
  }

  onOtherImagesChange(event: any) {
    this.otherImages = Array.from(event.target.files);
  }


  onSubmit() {
  if (!this.productForm.valid || !this.selectedFile) return;

  const formData = new FormData();
  formData.append('name', this.productForm.get('name')?.value);
  formData.append('description', this.productForm.get('description')?.value);
  formData.append('type', this.productForm.get('type')?.value);
  formData.append('category', this.productForm.get('category')?.value);
  formData.append('subCategory', this.productForm.get('subCategory')?.value);
  formData.append('capacity', this.productForm.get('capacity')?.value);
  formData.append('price', this.productForm.get('price')?.value);
  formData.append('mrp', this.productForm.get('mrp')?.value);
  formData.append('discountActive', this.productForm.get('discountActive')?.value ? 'true' : 'false');
  formData.append('image', this.selectedFile);

  // Multiple images
    this.mainImages.forEach(file => formData.append('mainImages', file));
    this.sideImages.forEach(file => formData.append('sideImages', file));
    this.otherImages.forEach(file => formData.append('otherImages', file));

  /*this.http.post('http://localhost:8080/api/products/upload', formData).subscribe({
    next: (res) => {
      alert('Product added successfully!');
      this.productForm.reset();
      this.selectedFile = null;
      this.mainImages = [];
        this.sideImages = [];
        this.otherImages = [];
    },
    error: (err) => {
      alert('Error adding product');
      console.error(err);
    }
  }); */
}


}
