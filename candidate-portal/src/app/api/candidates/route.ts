import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const fullName = formData.get('fullName') as string;
    const currentSalary = parseFloat(formData.get('currentSalary') as string);
    const currentCurrency = formData.get('currentCurrency') as string;
    const expectedSalary = parseFloat(formData.get('expectedSalary') as string);
    const expectedCurrency = formData.get('expectedCurrency') as string;
    const discipline = formData.get('discipline') as string;
    const location = formData.get('location') as string;
    const office = formData.get('office') as string;
    const yearsOfExperience = parseInt(formData.get('yearsOfExperience') as string);
    const cvFile = formData.get('cv') as File;

    if (!cvFile) {
      return NextResponse.json({ error: 'CV file is required' }, { status: 400 });
    }

    // Save file
    const bytes = await cvFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    const fileName = `${uuidv4()}-${cvFile.name}`;
    const filePath = join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    // Save to DB
    const candidate = await prisma.candidate.create({
      data: {
        fullName,
        currentSalary,
        currentCurrency,
        expectedSalary,
        expectedCurrency,
        discipline,
        location,
        office,
        yearsOfExperience,
        cvPath: fileName,
      },
    });

    return NextResponse.json({ id: candidate.id }, { status: 201 });
  } catch (error) {
    console.error('Error in /api/candidates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
