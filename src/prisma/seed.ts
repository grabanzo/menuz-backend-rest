import { PrismaClient, DayOfWeek, MealType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Iniciando seeding de la base de datos...');

  // Limpiar datos existentes
  await prisma.meal.deleteMany();
  await prisma.dayMenu.deleteMany();
  await prisma.weeklyMenu.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.user.deleteMany();
  await prisma.group.deleteMany();

  // Crear grupos de ejemplo
  const group1 = await prisma.group.create({
    data: {
      name: 'Familia',
    },
  });

  // Crear usuarios de ejemplo
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.create({
    data: {
      email: 'marcos@grabanzo.org',
      password: hashedPassword,
      name: 'Marcos',
      groupId: group1.id,
    },
  });

  await prisma.user.create({
    data: {
      email: 'cris@grabanzo.org',
      password: hashedPassword,
      name: 'Cris',
      groupId: group1.id,
    },
  });

  // Crear recetas de ejemplo
  const recipes = [
    {
      name: 'Paella Valenciana',
      description: 'La auténtica paella valenciana con pollo, conejo y verduras',
      instructions: '1. Calentar aceite en paellera\n2. Sofreír el pollo y conejo\n3. Añadir verduras\n4. Incorporar arroz y caldo\n5. Cocinar 20 minutos',
      ingredients: [
        { name: 'Arroz bomba', quantity: '400', unit: 'gramos' },
        { name: 'Pollo', quantity: '1', unit: 'pieza', notes: 'troceado' },
        { name: 'Conejo', quantity: '1/2', unit: 'pieza', notes: 'troceado' },
        { name: 'Judías verdes', quantity: '200', unit: 'gramos' },
        { name: 'Garrofón', quantity: '100', unit: 'gramos' },
        { name: 'Tomate rallado', quantity: '2', unit: 'cucharadas' },
        { name: 'Pimentón dulce', quantity: '1', unit: 'cucharadita' },
        { name: 'Azafrán', quantity: '1', unit: 'pizca' },
        { name: 'Aceite de oliva', quantity: '100', unit: 'ml' },
        { name: 'Caldo de pollo', quantity: '1', unit: 'litro' }
      ],
      groupId: group1.id,
    },
    {
      name: 'Ensalada César',
      description: 'Clásica ensalada césar con pollo y crutones',
      instructions: '1. Lavar y cortar lechuga\n2. Preparar salsa césar\n3. Tostar pan para crutones\n4. Asar pollo\n5. Mezclar todos los ingredientes',
      ingredients: [
        { name: 'Lechuga romana', quantity: '2', unit: 'piezas' },
        { name: 'Pechuga de pollo', quantity: '2', unit: 'piezas' },
        { name: 'Pan', quantity: '4', unit: 'rebanadas', notes: 'para crutones' },
        { name: 'Queso parmesano', quantity: '100', unit: 'gramos' },
        { name: 'Mayonesa', quantity: '4', unit: 'cucharadas' },
        { name: 'Ajo', quantity: '2', unit: 'dientes' },
        { name: 'Limón', quantity: '1', unit: 'pieza' },
        { name: 'Anchoas', quantity: '4', unit: 'filetes' }
      ],
      groupId: group1.id,
    },
    {
      name: 'Pasta Carbonara',
      description: 'Auténtica pasta carbonara italiana',
      instructions: '1. Cocer pasta al dente\n2. Sofreír panceta\n3. Batir huevos con queso\n4. Mezclar pasta caliente con huevos\n5. Servir inmediatamente',
      ingredients: [
        { name: 'Spaghetti', quantity: '400', unit: 'gramos' },
        { name: 'Panceta', quantity: '150', unit: 'gramos' },
        { name: 'Huevos', quantity: '4', unit: 'piezas', notes: 'solo yemas' },
        { name: 'Queso pecorino', quantity: '100', unit: 'gramos' },
        { name: 'Pimienta negra', quantity: '1', unit: 'pizca' }
      ],
      groupId: group1.id,
    },
    {
      name: 'Gazpacho Andaluz',
      description: 'Refrescante gazpacho perfecto para el verano',
      instructions: '1. Pelar y picar verduras\n2. Remojar pan\n3. Triturar todo junto\n4. Colar y sazonar\n5. Enfriar en nevera',
      ingredients: [
        { name: 'Tomates maduros', quantity: '1', unit: 'kg' },
        { name: 'Pepino', quantity: '1', unit: 'pieza' },
        { name: 'Pimiento verde', quantity: '1', unit: 'pieza' },
        { name: 'Cebolla', quantity: '1/2', unit: 'pieza' },
        { name: 'Ajo', quantity: '1', unit: 'diente' },
        { name: 'Pan del día anterior', quantity: '2', unit: 'rebanadas' },
        { name: 'Aceite de oliva', quantity: '50', unit: 'ml' },
        { name: 'Vinagre de jerez', quantity: '2', unit: 'cucharadas' },
        { name: 'Sal', quantity: '1', unit: 'pizca' }
      ],
      groupId: group1.id,
    }
  ];

  for (const recipeData of recipes) {
    await prisma.recipe.create({
      data: recipeData,
    });
  }

  // Crear menú semanal de ejemplo
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - startDate.getDay() + 1); // Lunes de esta semana

  const weeklyMenu = await prisma.weeklyMenu.create({
    data: {
      name: `Menú semana del ${startDate.getDate()} de ${startDate.toLocaleDateString('es-ES', { month: 'long' })}`,
      startDate,
      groupId: group1.id,
      isActive: true,
    },
  });

  // Crear días del menú con comidas
  const daysOfWeek = [
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY,
    DayOfWeek.SUNDAY,
  ];

  for (let i = 0; i < daysOfWeek.length; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    const dayMenu = await prisma.dayMenu.create({
      data: {
        dayOfWeek: daysOfWeek[i]!,
        date,
        weeklyMenuId: weeklyMenu.id,
      },
    });

    // Crear comidas para cada día
    const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER];
    
    for (const mealType of mealTypes) {
      await prisma.meal.create({
        data: {
          mealType,
          dayMenuId: dayMenu.id,
          notes: mealType === MealType.LUNCH && i === 0 ? 'Preparar con amor extra' : null,
        },
      });
    }
  }

  console.log('✅ Seeding completado exitosamente!');
  console.log('\n📊 Datos creados:');
  console.log('• 1 grupo');
  console.log('• 2 usuarios');
  console.log('• 4 recetas');
  console.log('• 1 menú semanal con 7 días y 21 comidas');
  console.log('\n🔐 Usuario de prueba: maria@example.com / password123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error durante el seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
