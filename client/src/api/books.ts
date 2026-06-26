import api from './axios';
import { BookListResponse, Book } from '../types';

export interface BookQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: string;
}

export const booksApi = {
  list: (params: BookQuery) =>
    api.get<BookListResponse>('/books', { params }).then((r) => r.data),

  categories: () =>
    api.get<{ categories: string[] }>('/books/categories').then((r) => r.data.categories),

  get: (id: string) => api.get<{ book: Book }>(`/books/${id}`).then((r) => r.data.book),

  featured: () =>
    api
      .get<{ topSelling: Book[]; flashSale: Book[] }>('/books/featured')
      .then((r) => r.data),
};
