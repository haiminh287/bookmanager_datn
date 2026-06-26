import { ReactNode } from 'react';
import { Book } from '../types';
import { BookCard } from './BookCard';

// Hang sach cuon ngang (dung cho Top ban chay / Flash sale)
export const FeaturedRow = ({
  title,
  icon,
  accent,
  books,
}: {
  title: string;
  icon: ReactNode;
  accent: string;
  books: Book[];
}) => {
  if (books.length === 0) return null;
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-2">
        <span className={`grid h-8 w-8 place-items-center rounded-lg text-lg ${accent}`}>{icon}</span>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {books.map((b) => (
          <div key={b._id} className="w-40 shrink-0 sm:w-44">
            <BookCard book={b} />
          </div>
        ))}
      </div>
    </section>
  );
};
