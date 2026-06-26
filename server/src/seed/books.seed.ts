import mongoose from 'mongoose';
import { Book } from '../models/Book';
import { Category } from '../models/Category';
import { env } from '../config/env';
import { slugify } from '../utils/helpers';

/**
 * Crawl du lieu sach that tu Open Library (mien phi, khong can API key),
 * roi bo sung cac truong thuong mai (gia, giam gia, danh gia, da ban)
 * bang du lieu sinh ngau nhien hop ly.
 *
 * Chay: npm run seed:books
 */

// category hien thi (VN)  ->  tu khoa tim tren Open Library (EN, nhieu sach co bia)
const CATEGORIES: { name: string; query: string }[] = [
  { name: 'Lập trình', query: 'programming' },
  { name: 'Kinh tế', query: 'business economics' },
  { name: 'Tiểu thuyết', query: 'novel' },
  { name: 'Tâm lý học', query: 'psychology' },
  { name: 'Khoa học', query: 'science' },
  { name: 'Lịch sử', query: 'history' },
  { name: 'Self-help', query: 'self help' },
  { name: 'Thiếu nhi', query: 'children stories' },
];

interface OLDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
  first_sentence?: string[];
  subject?: string[];
}

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// Gia VND lam tron den nghin
const randomPrice = () => rand(50, 350) * 1000;
// Phan tron giam gia (co xac suat khong giam)
const randomDiscount = () => pick([0, 0, 0, 10, 15, 20, 25, 30, 35, 40, 50]);
// Diem danh gia 3.5 - 5.0
const randomRating = () => Math.round((Math.random() * 1.5 + 3.5) * 10) / 10;

const coverUrl = (id: number) => `https://covers.openlibrary.org/b/id/${id}-M.jpg`;

async function fetchCategory(query: string): Promise<OLDoc[]> {
  const url =
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}` +
    `&limit=24&fields=title,author_name,cover_i,first_sentence,subject`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open Library ${res.status} cho query "${query}"`);
  const data = (await res.json()) as { docs: OLDoc[] };
  return data.docs || [];
}

async function run() {
  await mongoose.connect(env.MONGO_URI);
  console.log('✓ Da ket noi MongoDB');

  const seen = new Set<string>();
  const books: Record<string, unknown>[] = [];

  for (const cat of CATEGORIES) {
    try {
      const docs = await fetchCategory(cat.query);
      let added = 0;
      for (const d of docs) {
        if (!d.title || !d.cover_i) continue;
        const key = d.title.toLowerCase().trim();
        if (seen.has(key)) continue;
        seen.add(key);

        const description =
          (d.first_sentence && d.first_sentence[0]) ||
          (d.subject && `Chu de: ${d.subject.slice(0, 4).join(', ')}`) ||
          'Mot cuon sach hay danh cho ban doc.';

        books.push({
          title: d.title,
          author: (d.author_name && d.author_name[0]) || 'Dang cap nhat',
          description,
          image: coverUrl(d.cover_i),
          category: cat.name,
          price: randomPrice(),
          discount: randomDiscount(),
          rating: randomRating(),
          ratingCount: rand(5, 800),
          soldCount: rand(0, 5000),
        });
        added++;
        if (added >= 15) break; // gioi han moi category
      }
      console.log(`  • ${cat.name}: +${added} sach`);
    } catch (err) {
      console.warn(`  ! Bo qua "${cat.name}":`, (err as Error).message);
    }
  }

  if (books.length === 0) {
    console.error('✗ Khong lay duoc sach nao. Kiem tra ket noi mang.');
    await mongoose.disconnect();
    process.exit(1);
  }

  await Book.deleteMany({});
  await Book.insertMany(books);
  console.log(`✓ Da them ${books.length} sach vao database`);

  // Dong bo danh sach the loai vao collection Category
  const catNames = [...CATEGORIES.map((c) => c.name), 'Khac'];
  for (const name of catNames) {
    await Category.updateOne(
      { name },
      { $setOnInsert: { name, slug: slugify(name) } },
      { upsert: true }
    );
  }
  console.log(`✓ Da dong bo ${catNames.length} the loai`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('✗ Seed sach that bai:', err);
  process.exit(1);
});
