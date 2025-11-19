import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { submissionId, userName, courseName, completionDate, formId, additionalFields } = await request.json();

    if (!submissionId || !userName || !courseName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([792, 612]);
    const { width, height } = page.getSize();

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    page.drawRectangle({
      x: 40,
      y: 40,
      width: width - 80,
      height: height - 80,
      borderColor: rgb(0.1, 0.1, 0.5),
      borderWidth: 3,
    });

    page.drawRectangle({
      x: 50,
      y: 50,
      width: width - 100,
      height: height - 100,
      borderColor: rgb(0.6, 0.6, 0.8),
      borderWidth: 1,
    });

    const titleText = 'Certificate of Completion';
    const titleSize = 42;
    page.drawText(titleText, {
      x: width / 2 - (timesRomanBoldFont.widthOfTextAtSize(titleText, titleSize) / 2),
      y: height - 120,
      size: titleSize,
      font: timesRomanBoldFont,
      color: rgb(0.1, 0.1, 0.5),
    });

    const presentedText = 'This certificate is proudly presented to';
    const presentedSize = 16;
    page.drawText(presentedText, {
      x: width / 2 - (timesRomanFont.widthOfTextAtSize(presentedText, presentedSize) / 2),
      y: height - 200,
      size: presentedSize,
      font: timesRomanFont,
      color: rgb(0.2, 0.2, 0.2),
    });

    const nameSize = 36;
    page.drawText(userName, {
      x: width / 2 - (helveticaBoldFont.widthOfTextAtSize(userName, nameSize) / 2),
      y: height - 260,
      size: nameSize,
      font: helveticaBoldFont,
      color: rgb(0, 0, 0),
    });

    page.drawLine({
      start: { x: 150, y: height - 270 },
      end: { x: width - 150, y: height - 270 },
      thickness: 1,
      color: rgb(0.5, 0.5, 0.5),
    });

    const completionText = `for successfully completing the`;
    const completionSize = 16;
    page.drawText(completionText, {
      x: width / 2 - (timesRomanFont.widthOfTextAtSize(completionText, completionSize) / 2),
      y: height - 320,
      size: completionSize,
      font: timesRomanFont,
      color: rgb(0.2, 0.2, 0.2),
    });

    const courseSize = 24;
    page.drawText(courseName, {
      x: width / 2 - (timesRomanBoldFont.widthOfTextAtSize(courseName, courseSize) / 2),
      y: height - 360,
      size: courseSize,
      font: timesRomanBoldFont,
      color: rgb(0.1, 0.1, 0.5),
    });

    let currentY = height - 410;
    if (additionalFields && additionalFields.length > 0) {
      const fieldSize = 12;
      additionalFields.forEach((field: { label: string; value: any }) => {
        const fieldValue = Array.isArray(field.value) ? field.value.join(', ') : String(field.value);
        const fieldText = `${field.label}: ${fieldValue}`;

        page.drawText(fieldText, {
          x: width / 2 - (timesRomanFont.widthOfTextAtSize(fieldText, fieldSize) / 2),
          y: currentY,
          size: fieldSize,
          font: timesRomanFont,
          color: rgb(0.3, 0.3, 0.3),
        });
        currentY -= 25;
      });
    }

    const dateText = `Date: ${completionDate || new Date().toLocaleDateString()}`;
    const dateSize = 14;
    page.drawText(dateText, {
      x: width / 2 - (timesRomanFont.widthOfTextAtSize(dateText, dateSize) / 2),
      y: 120,
      size: dateSize,
      font: timesRomanFont,
      color: rgb(0.3, 0.3, 0.3),
    });

    const idText = `Certificate ID: ${submissionId.substring(0, 8).toUpperCase()}`;
    const idSize = 10;
    page.drawText(idText, {
      x: width / 2 - (timesRomanFont.widthOfTextAtSize(idText, idSize) / 2),
      y: 90,
      size: idSize,
      font: timesRomanFont,
      color: rgb(0.5, 0.5, 0.5),
    });

    await supabase
      .from('submissions')
      .update({ certificate_generated: true })
      .eq('id', submissionId);

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Certificate-${userName.replace(/\s+/g, '-')}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('Certificate generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate certificate' },
      { status: 500 }
    );
  }
}
