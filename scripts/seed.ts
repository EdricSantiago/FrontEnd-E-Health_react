import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from '../db/schema';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum diatur');
const db = drizzle(neon(process.env.DATABASE_URL), { schema });
import { doctors,doctorSlots,products } from '../db/schema';
import { eq } from 'drizzle-orm';
const fixtures=[
 {name:'dr. Andini Putri',specialty:'Dokter Kulit',rating:'4.9',experience:'8 tahun',fee:75000,bio:'Berpengalaman menangani jerawat, komedo, dan masalah kulit lainnya.',imageUrl:'/assets/images/doctors/andini.jpg',slots:[[1,'09:00'],[1,'10:00'],[1,'13:00'],[3,'09:00'],[3,'11:00'],[5,'13:00'],[5,'14:00']]},
 {name:'dr. Raka Pratama',specialty:'Dokter Kulit',rating:'4.8',experience:'6 tahun',fee:70000,bio:'Fokus pada kulit sensitif dan perawatan kulit.',imageUrl:'/assets/images/doctors/raka.jpg',slots:[[2,'10:00'],[2,'11:00'],[4,'09:00'],[4,'10:00'],[6,'10:00']]},
 {name:'dr. Citra Lestari',specialty:'Dokter Kulit',rating:'4.9',experience:'10 tahun',fee:90000,bio:'Menangani alergi dan perawatan kulit.',imageUrl:'/assets/images/doctors/citra.jpg',slots:[[1,'14:00'],[3,'13:00'],[3,'14:00'],[5,'09:00']]},
 {name:'drh. Bima Saputra',specialty:'Dokter Hewan',rating:'4.7',experience:'7 tahun',fee:65000,bio:'Perawatan kesehatan kucing dan anjing.',imageUrl:'/assets/images/doctors/budi.jpg',slots:[[2,'09:00'],[4,'13:00'],[4,'14:00'],[6,'10:00']]},
] as const;
const catalog=[
 ['Paracetamol 500mg','obat','Strip',12000,'paracetamol.jpeg',13500],['Obat Batuk Cair','obat','Botol',28500,'obhcombi.jpeg',null],['Counterpain Gel 25g','obat','Tube',106500,'counterpain.jpeg',118800],['Antasida Tablet','obat','Strip',8000,'antasida.jpeg',null],['Vitamin C 1000mg','vitamin','Botol',45000,'vitaminc1000.jpeg',53000],['Vitamin D3 1000 IU','vitamin','Botol',39000,'vitamind3.jpeg',48700],['Multivitamin Anak','vitamin','Botol',52000,'multivitamin.jpeg',null],['Hand Sanitizer 100ml','lainnya','Botol',15000,'handsanitizer.jpeg',null],['Masker Medis (50pcs)','lainnya','Box',35000,'maskermedis.jpeg',46700],['Termometer Digital','lainnya','Unit',65000,'termometerdigital.jpeg',null]
] as const;
async function seed(){for(const d of fixtures){let [existing]=await db.select({id:doctors.id}).from(doctors).where(eq(doctors.name,d.name)).limit(1);if(!existing){[existing]=await db.insert(doctors).values({name:d.name,specialty:d.specialty,rating:d.rating,experience:d.experience,fee:d.fee,bio:d.bio,imageUrl:d.imageUrl}).returning({id:doctors.id});}for(const [weekday,time] of d.slots){await db.insert(doctorSlots).values({doctorId:existing.id,weekday,time}).onConflictDoNothing();}}
 for(const [name,category,unit,price,img,oldPrice] of catalog){const [existing]=await db.select({id:products.id}).from(products).where(eq(products.name,name)).limit(1);if(!existing)await db.insert(products).values({name,category,unit,price,imageUrl:'/assets/images/'+img,oldPrice});}
 console.log('Seed dokter dan produk selesai (idempotent)');}
seed().catch(e=>{console.error(e);process.exitCode=1;});
