import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

const DEMO_PASSWORD = "Cliente12345";

const BASE_URL = (
    process.env.BASE_URL || "http://localhost:3000"
).replace(/\/$/, "");

const RESERVATION_EXPIRATION_HOURS = Number(
    process.env.RESERVATION_EXPIRATION_HOURS ?? 3
);

// Restaurantes
const restaurantsData = [
    {
        name: "Panadería del Barrio",
        address: "Av. Cabildo 1500, Belgrano",
        description: "Panadería artesanal con productos frescos y elaboración propia.",
    },
    {
        name: "Pizzería Italiana",
        address: "Av. Corrientes 3200, Almagro",
        description: "Pizzas artesanales elaboradas con ingredientes seleccionados.",
    },
    {
        name: "Cocina Natural",
        address: "Av. Santa Fe 4200, Palermo",
        description: "Comidas saludables, frescas y vegetarianas.",
    },
    {
        name: "Sabores Argentinos",
        address: "Av. Rivadavia 5400, Caballito",
        description: "Comidas caseras y tradicionales de la cocina argentina.",
    },
    {
        name: "Café Verde",
        address: "Av. Directorio 1200, Flores",
        description: "Cafetería de especialidad con opciones dulces y saladas.",
    },
];

// Clientes
const customers = [
    "Sofía Martínez",
    "Martín Fernández",
    "Valentina Gómez",
    "Lucas Rodríguez",
    "Camila López",
    "Nicolás García",
    "Julieta Pérez",
    "Tomás Romero",
    "Lucía Torres",
    "Mateo Silva",
];

// Excedentes
const foods = [
    {
        name: "Pack de medialunas",
        foodType: "Panadería",
        storageType: "AMBIENTE",
        weightKg: 0.5,
        originalPrice: 5000,
        rescuePrice: 3500,
        imageUrls: [
            `${BASE_URL}/images/surpluses/medialunas.jpg`,
        ],
    },
    {
        name: "Pizza napolitana",
        foodType: "Pizzería",
        storageType: "REFRIGERADO",
        weightKg: 0.75,
        originalPrice: 6000,
        rescuePrice: 4800,
        imageUrls: [
            `${BASE_URL}/images/surpluses/pizza.jpg`,
        ],
    },
    {
        name: "Ensalada completa",
        foodType: "Vegetariana",
        storageType: "REFRIGERADO",
        weightKg: 1,
        originalPrice: 7000,
        rescuePrice: 5600,
        imageUrls: [
            `${BASE_URL}/images/surpluses/ensalada.jpg`,
        ],
    },
    {
        name: "Locro criollo",
        foodType: "Comida casera",
        storageType: "CALIENTE",
        weightKg: 1.25,
        originalPrice: 9000,
        rescuePrice: 6300,
        imageUrls: [
            `${BASE_URL}/images/surpluses/locro.jpg`,
        ],
    },
    {
        name: "Pack de empanadas",
        foodType: "Comida casera",
        storageType: "REFRIGERADO",
        weightKg: 1.5,
        originalPrice: 10000,
        rescuePrice: 8000,
        imageUrls: [
            `${BASE_URL}/images/surpluses/empanadas.jpg`,
        ],
    },
];

// Generar fechas relativas al día actual en Argentina
function getDate(daysOffset = 0) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Argentina/Buenos_Aires",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    const date = new Date(`${today}T00:00:00.000Z`);

    date.setUTCDate(date.getUTCDate() + daysOffset);

    return date.toISOString().slice(0, 10);
}

// Determinar el estado de las reservas
function getStatus(index) {

    if (index < 12) return "RETIRADA";
    if (index < 16) return "RESERVADA";
    if (index < 18) return "CANCELADA";

    return "NO_RETIRADA";
}

// Calcular el vencimiento efectivo de una reserva
function calculateExpiration(
    createdAt,
    pickupStart,
    pickupEnd,
    foodExpiration
) {

    const effectiveStart = Math.max(
        createdAt.getTime(),
        pickupStart.getTime()
    );

    const maxExpiration =
        effectiveStart +
        RESERVATION_EXPIRATION_HOURS * 60 * 60 * 1000;

    return new Date(
        Math.min(
            maxExpiration,
            pickupEnd.getTime(),
            foodExpiration.getTime()
        )
    );
}

async function main() {

    // Seguridad: permitir datos demo únicamente con autorización explícita
    const databaseUrl = new URL(process.env.DATABASE_URL);

    const isLocalDevelopment =
        process.env.NODE_ENV === "development" &&
        ["localhost", "127.0.0.1"].includes(databaseUrl.hostname);

    const isAuthorizedDemo =
        process.env.ALLOW_DEMO_SEED === "true" &&
        databaseUrl.hostname.endsWith(".pooler.supabase.com");

    if (!isLocalDevelopment && !isAuthorizedDemo) {
        throw new Error(
            "No está autorizada la ejecución del seed demo"
        );
    }

    // Validar configuración del vencimiento
    if (
        !Number.isFinite(RESERVATION_EXPIRATION_HOURS) ||
        RESERVATION_EXPIRATION_HOURS <= 0
    ) {
        throw new Error(
            "RESERVATION_EXPIRATION_HOURS debe ser un número positivo"
        );
    }

    console.log("🌱 Cargando datos de EcoBite...");

    // Evitar duplicar los datos
    const existingCustomer = await prisma.user.findUnique({
        where: {
            email: "sofia.martinez@ecobite.com",
        },
    });

    if (existingCustomer) {
        console.log("Los datos ya fueron cargados.");
        return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    await prisma.$transaction(async (tx) => {

        // 1. Crear 10 clientes
        const users = [];

        for (const customerName of customers) {

            const email = customerName
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/\s+/g, ".");

            const user = await tx.user.create({
                data: {
                    name: customerName,
                    email: `${email}@ecobite.com`,
                    passwordHash,
                    role: "CLIENTE",
                    createdAt: new Date(
                        `${getDate(-35)}T09:00:00-03:00`
                    ),
                },
            });

            users.push(user);
        }

        // 2. Crear 5 restaurantes
        const restaurants = [];

        for (const restaurantData of restaurantsData) {

            const restaurant = await tx.restaurant.create({
                data: {
                    ...restaurantData,
                    isActive: true,
                    createdAt: new Date(
                        `${getDate(-35)}T09:00:00-03:00`
                    ),
                },
            });

            restaurants.push(restaurant);
        }

        // 3. Crear 20 excedentes
        for (let i = 0; i < 20; i++) {

            const food = foods[i % foods.length];
            const restaurant = restaurants[i % restaurants.length];
            const status = getStatus(i);

            // Reservas pendientes: fechas futuras.
            // Resto de las reservas: fechas históricas.
            const daysOffset = status === "RESERVADA"
                ? i - 11
                : -(i + 1);

            const date = getDate(daysOffset);

            const createdAt = status === "RESERVADA"
                ? new Date()
                : new Date(`${date}T09:00:00-03:00`);

            const preparedAt = status === "RESERVADA"
                ? null
                : new Date(`${date}T08:00:00-03:00`);

            // Horarios ficticios para pruebas del sistema
            const pickupStart = new Date(
                `${date}T17:00:00-03:00`
            );

            const pickupEnd = new Date(
                `${date}T22:00:00-03:00`
            );

            const foodExpiration = new Date(
                `${date}T23:00:00-03:00`
            );

            // Stock inicial: 10 unidades.
            // Cada excedente tiene 7 unidades reservadas.
            const quantityAvailable = status === "CANCELADA"
                ? 10
                : 3;

            const surplus = await tx.surplus.create({
                data: {
                    restaurantId: restaurant.id,

                    // Incluye nombre, tipo, precios, peso e imágenes
                    ...food,

                    // Conservación y vencimiento
                    preparedAt,
                    expiresAt: foodExpiration,

                    quantityAvailable,

                    date: new Date(`${date}T00:00:00Z`),
                    pickupFrom: new Date("1970-01-01T17:00:00Z"),
                    pickupUntil: new Date("1970-01-01T22:00:00Z"),

                    createdAt,
                },
            });

            // 4. Crear 5 reservas por excedente
            for (let j = 0; j < 5; j++) {

                const user = users[(i + j) % users.length];

                const quantity = (j % 2) + 1;

                const reservationNumber = i * 5 + j + 1;

                const reservationCreatedAt = status === "RESERVADA"
                    ? new Date()
                    : new Date(`${date}T12:00:00-03:00`);

                const reservationExpiration = calculateExpiration(
                    reservationCreatedAt,
                    pickupStart,
                    pickupEnd,
                    foodExpiration
                );

                // Retiro dentro del plazo permitido
                const pickedUpAt = status === "RETIRADA"
                    ? new Date(
                        pickupStart.getTime() +
                        Math.min(
                            60 * 60 * 1000,
                            (
                                reservationExpiration.getTime() -
                                pickupStart.getTime()
                            ) / 2
                        )
                    )
                    : null;

                await tx.reservation.create({
                    data: {
                        userId: user.id,
                        surplusId: surplus.id,

                        quantity,
                        unitPrice: surplus.rescuePrice,
                        unitWeightKg: surplus.weightKg,
                        totalAmount: surplus.rescuePrice.mul(quantity),

                        pickupCode: `EC${String(reservationNumber)
                            .padStart(4, "0")}`,

                        status,
                        expiresAt: reservationExpiration,

                        createdAt: reservationCreatedAt,
                        pickedUpAt,
                    },
                });
            }
        }

    }, {
        timeout: 60000,
    });

    console.log("✅ Datos cargados correctamente.");
    console.log("👤 10 clientes");
    console.log("🏪 5 restaurantes");
    console.log("🍽️ 20 excedentes");
    console.log("📦 100 reservas");
    console.log("   - 60 RETIRADA");
    console.log("   - 20 RESERVADA");
    console.log("   - 10 CANCELADA");
    console.log("   - 10 NO_RETIRADA");
}

main()
    .catch((error) => {
        console.error("❌ Error al cargar datos:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });