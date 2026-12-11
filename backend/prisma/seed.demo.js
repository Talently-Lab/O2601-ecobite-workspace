import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

const DEMO_PASSWORD = "Cliente12345";

const restaurantsData = [
    {
        name: "Demo - Panadería del Barrio",
        address: "Av. Cabildo 1500, Belgrano",
    },
    {
        name: "Demo - Pizzería Italiana",
        address: "Av. Corrientes 3200, Almagro",
    },
    {
        name: "Demo - Cocina Natural",
        address: "Av. Santa Fe 4200, Palermo",
    },
    {
        name: "Demo - Sabores Argentinos",
        address: "Av. Rivadavia 5400, Caballito",
    },
    {
        name: "Demo - Café Verde",
        address: "Av. Directorio 1200, Flores",
    },
];

const foods = [
    {
        name: "Pack de medialunas",
        foodType: "Panadería",
        weightKg: 0.5,
        originalPrice: 5000,
        rescuePrice: 3500,
    },
    {
        name: "Pizza napolitana",
        foodType: "Pizzería",
        weightKg: 0.75,
        originalPrice: 6000,
        rescuePrice: 4800,
    },
    {
        name: "Ensalada completa",
        foodType: "Vegetariana",
        weightKg: 1,
        originalPrice: 7000,
        rescuePrice: 5600,
    },
    {
        name: "Locro criollo",
        foodType: "Comida casera",
        weightKg: 1.25,
        originalPrice: 9000,
        rescuePrice: 6300,
    },
    {
        name: "Pack de empanadas",
        foodType: "Comida casera",
        weightKg: 1.5,
        originalPrice: 10000,
        rescuePrice: 8000,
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

// Determinar el estado de las reservas de cada lote
function getStatus(index) {
    if (index < 12) return "RETIRADA";
    if (index < 16) return "RESERVADA";
    if (index < 18) return "CANCELADA";

    return "NO_RETIRADA";
}

async function main() {

    // Seguridad: ejecutar únicamente en desarrollo local
    const databaseUrl = new URL(process.env.DATABASE_URL);

    if (
        process.env.NODE_ENV !== "development" ||
        !["localhost", "127.0.0.1"].includes(databaseUrl.hostname)
    ) {
        throw new Error(
            "El seed demo solo puede ejecutarse en desarrollo local"
        );
    }

    console.log("Cargando datos de demostración...");

    // Evitar duplicar los datos de demostración
    const existingDemo = await prisma.restaurant.findFirst({
        where: {
            name: restaurantsData[0].name,
        },
    });

    if (existingDemo) {
        console.log("Los datos demo ya fueron cargados.");
        return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    await prisma.$transaction(async (tx) => {

        // 1. Crear 10 clientes
        const users = [];

        for (let i = 1; i <= 10; i++) {

            const user = await tx.user.create({
                data: {
                    name: `Cliente Demo ${i}`,
                    email: `demo.cliente${i}@ecobite.test`,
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
                    description: "Restaurante de demostración",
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

            // Reservas pendientes: fechas futuras
            // Resto de las reservas: fechas históricas
            const daysOffset = status === "RESERVADA"
                ? i - 11
                : -(i + 1);

            const date = getDate(daysOffset);

            const createdAt = status === "RESERVADA"
                ? new Date()
                : new Date(`${date}T09:00:00-03:00`);

            const surplus = await tx.surplus.create({
                data: {
                    restaurantId: restaurant.id,
                    ...food,
                    imageUrls: [],
                    quantityAvailable: 3,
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

                await tx.reservation.create({
                    data: {
                        userId: user.id,
                        surplusId: surplus.id,
                        quantity,
                        unitPrice: surplus.rescuePrice,
                        unitWeightKg: surplus.weightKg,
                        totalAmount: surplus.rescuePrice.mul(quantity),
                        pickupCode: `D${String(reservationNumber)
                            .padStart(5, "0")}`,
                        status,
                        createdAt: status === "RESERVADA"
                            ? new Date()
                            : new Date(`${date}T12:00:00-03:00`),

                        pickedUpAt: status === "RETIRADA"
                            ? new Date(`${date}T18:00:00-03:00`)
                            : null,
                    },
                });
            }
        }

    }, {
        timeout: 60000,
    });

    console.log("Datos demo cargados correctamente.");
    console.log("10 clientes");
    console.log("5 restaurantes");
    console.log("20 excedentes");
    console.log("100 reservas");
}

main()
    .catch((error) => {
        console.error("Error al cargar datos demo:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });