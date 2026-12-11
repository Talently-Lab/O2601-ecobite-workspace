import "dotenv/config";
import prisma from "../src/config/prisma.js";
import bcrypt from "bcryptjs";

const BASE_URL = (
  process.env.BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

// Seed de datos ADMIN para la aplicación EcoBite
async function seedAdmin() {

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Faltan credenciales ADMIN en .env");
  }

  if (ADMIN_PASSWORD.length < 10) {
    throw new Error(
      "ADMIN_PASSWORD debe tener al menos 10 caracteres"
    );
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();

  // Verificar si ya existe un administrador
  const existingAdmin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
  });

  if (existingAdmin) {

    if (existingAdmin.email !== email) {
      throw new Error("Ya existe otro administrador");
    }

    console.log("✅ Administrador existente:", existingAdmin.email);
    return;
  }

  // Evitar reutilizar una cuenta cliente
  const existingEmail = await prisma.user.findUnique({
    where: { email },
  });

  if (existingEmail) {
    throw new Error("El email ya pertenece a otro usuario");
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      name: ADMIN_NAME.trim(),
      email,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("✅ Administrador creado:", admin.email);
}

// Carga inicial de datos de EcoBite
async function main() {

  console.log("🌱 Cargando datos de EcoBite...");

  await seedAdmin();

  // 1. Buscar restaurante para evitar duplicados
  let restaurant = await prisma.restaurant.findFirst({
    where: {
      name: "Panadería EcoBite",
    },
  });

  // 2. Crear restaurante si no existe
  if (!restaurant) {

    restaurant = await prisma.restaurant.create({
      data: {
        name: "Panadería EcoBite",
        address: "Av. Cabildo 1500, CABA",
        description: "Panadería artesanal con packs de comida para rescatar",
        isActive: true,
      },
    });
  }

  console.log("✅ Restaurante:", restaurant.name);

  // 3. Buscar excedente para evitar duplicados
  const existingSurplus = await prisma.surplus.findFirst({
    where: {
      restaurantId: restaurant.id,
      name: "Pack de medialunas",
    },
  });

  // 4. Obtener la fecha de mañana en Argentina
  const localNow = new Date(
    Date.now() - 3 * 60 * 60 * 1000
  );

  localNow.setUTCDate(localNow.getUTCDate() + 1);

  const demoDate = localNow.toISOString().slice(0, 10);

  // 5. Datos del excedente
  const surplusData = {
    restaurantId: restaurant.id,
    name: "Pack de medialunas",

    imageUrls: [
      `${BASE_URL}/images/surpluses/medialunas.jpg`,
    ],

    foodType: "Panadería",

    // Conservación y vencimiento del alimento
    storageType: "AMBIENTE",
    preparedAt: null,
    expiresAt: new Date(`${demoDate}T22:00:00-03:00`),

    // Stock, peso y precios
    quantityAvailable: 5,
    weightKg: "0.500",
    originalPrice: "5000.00",
    rescuePrice: "3500.00",

    // Fecha y horario de retiro
    date: new Date(`${demoDate}T00:00:00Z`),
    pickupFrom: new Date("1970-01-01T17:00:00.000Z"),
    pickupUntil: new Date("1970-01-01T20:00:00.000Z"),
  };

  // 6. Crear el excedente si no existe
  const surplus = existingSurplus
    ? existingSurplus
    : await prisma.surplus.create({
        data: surplusData,
      });

  console.log("✅ Excedente:", surplus.name);
  console.log("📅 Fecha de retiro:", surplus.date);
  console.log("⏰ Vencimiento del alimento:", surplus.expiresAt);

  console.log("🎉 Datos cargados correctamente");
}

main()
  .catch((error) => {
    console.error("❌ Error al cargar datos:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });