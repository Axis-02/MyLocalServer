# my-serv

Local web server และฐานข้อมูลสำหรับโรงงาน ออกแบบให้รันบน Edge device ได้  ทุกอย่างรันผ่าน Docker Compose และเข้าถึงจากระยะไกลผ่าน Tailscale โดยไม่ต้องเปิดพอร์ตออกอินเทอร์เน็ต

## ที่มาของโปรเจกต์

โรงงานต้องการที่เก็บข้อมูลและหน้า Dashboard ที่อยู่ในเครือข่ายภายใน ไม่พึ่งบริการคลาวด์ และตั้งค่าใหม่ได้เร็วเมื่อเปลี่ยนเครื่อง โปรเจกต์นี้จึงรวม web server, PostgreSQL และเครื่องมือจัดการฐานข้อมูลไว้ในชุดเดียว สั่งรันด้วยคำสั่งเดียว และเปิดขึ้นเองเมื่อเครื่องบูต

## Tech Stack

- **Backend:** Node.js, Express
- **Frontend:** HTML, CSS, JavaScript (ธีม Y2K)
- **Database:** PostgreSQL 16 (Alpine) พร้อม Docker Volume เก็บข้อมูลถาวร
- **DB Admin:** pgAdmin 4
- **Infrastructure:** Docker, Docker Compose
- **Remote access:** Tailscale

## Services

| Service | Container | Host port | Container port | หน้าที่ |
| :--- | :--- | :---: | :---: | :--- |
| `web-server` | `my-serv-web` | 3000 | 3000 | เสิร์ฟหน้าเว็บและ API ที่เชื่อมต่อฐานข้อมูล |
| `postgres` | `my-serv-postgres` | 5433 | 5432 | ฐานข้อมูลหลัก |
| `pgadmin` | `my-serv-pgadmin` | 5051 | 80 | จัดการฐานข้อมูลผ่านเว็บ |

ทุก container ตั้ง `restart: always` ระบบจึงกลับมาทำงานเองหลังไฟดับหรือรีบูตเครื่อง

## โครงสร้างโปรเจกต์

```text
my-serv/
├── public/
│   └── index.html        # หน้าเว็บแสดงสถานะระบบ
├── docker-compose.yml    # นิยาม service ทั้งสามตัว
├── Dockerfile            # image ของ Node.js server
├── index.js              # Backend API และการเชื่อมต่อ PostgreSQL
├── package.json
├── .dockerignore
└── .env                  # ค่าคอนฟิก (ไม่ commit)
```

## เริ่มใช้งาน

ต้องมี Docker และ Docker Compose (Docker Desktop บน Windows หรือ Docker Engine บน Ubuntu)

**1. สร้างไฟล์ `.env`** ไว้ข้าง `docker-compose.yml`

```env
DB_HOST=127.0.0.1
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=<your_db_password>
DB_NAME=postgres
PORT=3000

PGADMIN_EMAIL=<your_email>
PGADMIN_PASSWORD=<your_pgadmin_password>
```

**2. รันระบบ**

```bash
docker compose up -d --build
```

**3. เปิดใช้งาน**

| ปลายทาง | URL |
| :--- | :--- |
| เว็บ (เครื่องตัวเอง) | `http://localhost:3000` |
| เว็บ (LAN เดียวกัน) | `http://<local-ip>:3000` |
| เว็บ (ผ่าน Tailscale) | `http://<tailscale-ip>:3000` |
| pgAdmin | `http://localhost:5051` |

หมายเหตุ: ผ่าน Tailscale ใช้ `http://` เท่านั้น

## เชื่อม pgAdmin กับ PostgreSQL

ใน pgAdmin เลือก Add New Server แล้วกรอก

| ช่อง | ค่า |
| :--- | :--- |
| Host | `postgres` |
| Port | `5432` |
| Maintenance database | `postgres` |
| Username | `postgres` |
| Password | ค่า `DB_PASSWORD` ใน `.env` |

ใช้ `postgres` เป็น host ไม่ใช่ `localhost` เพราะ pgAdmin อยู่ใน network เดียวกับ database ภายใน Docker Compose และ port ที่ใช้คือ 5432 ตัวจริงของ container ไม่ใช่ 5433 ที่ map ออกมาที่เครื่อง host

## คำสั่งที่ใช้บ่อย

```bash
docker ps                          # ดูสถานะ container
docker logs my-serv-web            # ดู log ของ web server
docker compose up -d --build       # build และรันใหม่หลังแก้โค้ด
docker compose stop                # หยุดระบบ (ข้อมูลใน volume ยังอยู่)
```

## ข้อควรระวังด้านความปลอดภัย

- เปลี่ยนรหัสผ่านใน `.env` ให้เป็นค่าที่คาดเดายาก และอย่า commit ไฟล์นี้ขึ้น Git
- ไม่ควร forward พอร์ต 5433 และ 5051 ออกอินเทอร์เน็ต ให้เข้าผ่าน LAN หรือ Tailscale เท่านั้น

## แนวทางพัฒนาต่อ

- ระบบสำรองข้อมูล (backup) ฐานข้อมูลอัตโนมัติ
- ระบบ login สำหรับหน้า Dashboard
- แสดงข้อมูลจากเซ็นเซอร์หรือเครื่องจักรแบบเรียลไทม์