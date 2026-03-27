import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ProductService } from '../../core/services/product-service';
import { CommonModule } from '@angular/common';
import { Category, Product, ProductResponse } from '../../core/models/product.model';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-products',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private productService = inject(ProductService);
  private cdr = inject(ChangeDetectorRef);
  products: Product[] = [];
  totalProducts: number = 0;
  categories: Category[] = [];
  isLoading: boolean = false;
  selectedCategory: string = '';
  searchKeyword: string = '';
  productForm!: FormGroup;
  selectedFile: File | null = null;
  currentProductId: string | undefined; // بدل any
  isEditMode: boolean = false;
  ngOnInit() {
    this.initForm();
    this.loadProducts();
    this.loadCategories();
  }
  initForm() {
    this.productForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      slug: new FormControl(['', [Validators.required]]),
      description: new FormControl('', [Validators.required]),
      price: new FormControl(0, [Validators.required, Validators.min(1)]),
      stock_quantity: new FormControl(0, [Validators.required, Validators.min(0)]),
      category_id: new FormControl('', [Validators.required]),
      image: new FormControl(null),
    });
  }
  onSubmit() {
    // شيلنا شرط !this.selectedFile لأن في التعديل مش شرط يغير الصورة
    if (this.productForm.invalid) return;

    const formData = new FormData();
    formData.append('name', this.productForm.value.name);
    formData.append('description', this.productForm.value.description);
    formData.append('price', this.productForm.value.price);
    formData.append('stock_quantity', this.productForm.value.stock_quantity);
    formData.append('category_id', this.productForm.value.category_id);

    // نبعت الصورة بس لو اليوزر اختار ملف جديد
    if (this.selectedFile) {
      formData.append('image', this.selectedFile, this.selectedFile.name);
    }

    const id = this.productForm.get('_id')?.value;

    if (id) {
      // --- حالة التعديل (Update) ---
      this.productService.updateProduct(id, formData).subscribe({
        next: (res) => {
          alert('Product Updated Successfully! ✅');
          this.finishOperation();
        },
        error: (err) => console.error('Update Error:', err),
      });
    } else {
      // --- حالة الإضافة (Create) ---
      // هنا لازم الصورة تكون موجودة في الإضافة الجديدة
      if (!this.selectedFile) {
        alert('Please select an image');
        return;
      }

      this.productService.createProduct(formData).subscribe({
        next: (res) => {
          alert('Product Added Successfully! 🚀');
          this.finishOperation();
        },
        error: (err) => console.error('Create Error:', err),
      });
    }
  }
  finishOperation() {
    this.productForm.reset();
    this.productForm.removeControl('_id'); // مهم عشان يرجع لحالة الـ Add
    this.selectedFile = null;
    this.loadProducts();
  }
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }
  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (data: Category[]) => {
        // حددنا النوع عشان نلغي الـ any
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (err: Error) => {
        console.error('Error loading categories:', err.message);
      },
    });
  }
  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts(this.selectedCategory, this.searchKeyword).subscribe({
      next: (res: ProductResponse) => {
        if (Array.isArray(res)) {
          this.products = res;
        }
        // لو السيرفر بيبعت كائن جواه مصفوفة (زي ما عملنا في الـ Interface):
        else if (res && res.products) {
          this.products = res.products;
        }
        console.log(this.products);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('حصل خطأ وأنت بتجيب البيانات:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product? ⚠️')) {
      this.productService.deleteProduct(id).subscribe(() => {
        this.products = this.products.filter((p) => p._id !== id);
        this.cdr.detectChanges();
      });
    }
  }
  onEdit(product: Product) {
    this.isEditMode = true;
    this.currentProductId = product._id;

    // بنملا الفورم ونضمن إن البيانات ماشية مع الـ Model
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock_quantity: product.stock_quantity,
      // هنا بنتعامل مع الـ Category سواء كانت Object كامل أو ID بس
      category_id:
        typeof product.category_id === 'object' ? product.category_id._id : product.category_id,
    });
  }
  // 1. دالة فتح المودال للإضافة (تنظيف الفورم)
  openAddModal() {
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      stock_quantity: 0,
      category_id: '',
      image: null,
    });
    this.selectedFile = null; // تصفير الصورة المختارة
  }

  // 2. دالة فتح المودال للتعديل (ملء الفورم ببيانات المنتج)
  editProduct(prod: Product) {
    // بنستخدم patchValue عشان نملا الحقول اللي موجودة بس
    this.productForm.patchValue({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      stock_quantity: prod.stock_quantity,
      category_id: prod.category_id?._id || prod.category_id, // حسب شكل الداتا من الباك-إند
    });

    if (!this.productForm.contains('_id')) {
      this.productForm.addControl('_id', new FormControl(prod._id));
    } else {
      this.productForm.get('_id')?.setValue(prod._id);
    }
  }
}
