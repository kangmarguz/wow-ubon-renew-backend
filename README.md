# WOW Ubon Server

Backend API สำหรับเว็บรวมข้อมูลร้านอาหาร ที่พัก และสถานที่ท่องเที่ยวของจังหวัดอุบลราชธานี พัฒนาด้วย Express + Prisma + PostgreSQL

## Stack

- Node.js
- Express
- Prisma
- PostgreSQL
- JWT
- bcrypt
- multer
- Cloudinary
- helmet
- cors
- express-rate-limit
- morgan
- Vitest

## ความสามารถหลัก

- auth: register, login, me
- manual password reset flow แบบ `request -> admin approve -> force change password`
- public places API
- owner places / reviews API
- admin moderation API สำหรับ places, reviews, users, password resets
- image upload ผ่าน Cloudinary
- health check endpoint

## Requirements

- Node.js 18+ แนะนำ
- npm
- PostgreSQL

## Environment Variables

ค่าที่ backend อ่านจาก `server/src/config/env.js`

```env
PORT=3333
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB_NAME
JWT_SECRET=your-jwt-secret
CORS_ORIGIN=http://localhost:5173
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_FOLDER=wow-ubon
```

หมายเหตุ:

- `DATABASE_URL` และ `JWT_SECRET` เป็น required
- `CORS_ORIGIN` ถ้าไม่ตั้ง ระบบจะ fallback ไปใช้ `CLIENT_URL` และสุดท้าย `http://localhost:5173`
- ชุด Cloudinary เป็น optional ในระดับ env schema แต่จำเป็นถ้าจะใช้ upload รูปจริง

## ติดตั้ง

```bash
npm install
```

## เตรียมฐานข้อมูล

1. สร้าง PostgreSQL database
2. ตั้งค่า `DATABASE_URL` ใน `.env`
3. generate Prisma client
4. รัน migrations
5. seed ข้อมูล admin ถ้าต้องการ

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## รันเซิร์ฟเวอร์

สำหรับ development:

```bash
npm run dev
```

สำหรับ start ปกติ:

```bash
npm start
```

default server จะรันที่ `http://localhost:3333`

## Scripts

```bash
npm run dev
npm start
npm test
npm run test:watch
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Health Check

```http
GET /api/health
```

ตัวอย่าง response:

```json
{
  "success": true,
  "data": {
    "status": "ok"
  }
}
```

## Seed Admin

seed ปัจจุบันใน `prisma/seed.js` จะสร้าง admin นี้ถ้ายังไม่มี:

- email: `admin@email.com`
- password: `admin1234`

## โครงสร้างที่ควรรู้

```text
src/
  config/             env และ prisma bootstrap
  features/           auth, places, reviews, my, admin, uploads
  middlewares/        auth, error handler, guards
  routes/             api router
prisma/
  schema.prisma
  migrations/
  seed.js
```

## Testing

รัน test ทั้งหมด:

```bash
npm test
```

ใช้ watch mode:

```bash
npm run test:watch
```

## หมายเหตุ

- schema ใช้ `cuid()` เป็น primary key ทุกตาราง
- public จะเห็นเฉพาะ places ที่ `APPROVED` และ `isActive = true`
- ถ้าแก้ place ที่เคย approved แล้ว ระบบจะ reset สถานะกลับ `PENDING`
- ถ้า upload รูปมีปัญหา ให้เช็ก Cloudinary env ก่อนเป็นลำดับแรก
