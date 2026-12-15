// @ts-nocheck
import PDFDocument from 'pdfkit';

interface ResumeData {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  summary?: string;
  workExperiences: Array<{
    title: string;
    company: string;
    location?: string;
    startDate: Date | string;
    endDate?: Date | string | null;
    isCurrent?: boolean;
    description?: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field?: string;
    startDate: Date | string;
    endDate?: Date | string | null;
    gpa?: number;
  }>;
  skills: Array<{ name: string }>;
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function formatPeriod(start: Date | string, end?: Date | string | null, isCurrent?: boolean): string {
  const s = formatDate(start);
  const e = isCurrent || !end ? 'Present' : formatDate(end);
  return `${s} - ${e}`;
}

export function generateResumePdf(data: ResumeData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 55, right: 55 },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

      // ── Header ──────────────────────────────────────────────────────────
      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#1a1a1a')
        .text(data.fullName, { align: 'center' });

      const contactParts: string[] = [];
      if (data.location) contactParts.push(data.location);
      if (data.email) contactParts.push(data.email);
      if (data.phone) contactParts.push(data.phone);

      if (contactParts.length > 0) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#555555')
          .text(contactParts.join('  |  '), { align: 'center' });
      }

      if (data.linkedinUrl) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#555555')
          .text(data.linkedinUrl.replace(/^https?:\/\//, ''), { align: 'center' });
      }

      doc.moveDown(0.5);

      // Divider
      const drawDivider = () => {
        const y = doc.y;
        doc
          .moveTo(doc.page.margins.left, y)
          .lineTo(doc.page.width - doc.page.margins.right, y)
          .strokeColor('#cccccc')
          .lineWidth(0.5)
          .stroke();
        doc.moveDown(0.4);
      };

      const sectionTitle = (title: string) => {
        doc.moveDown(0.3);
        doc
          .font('Helvetica-Bold')
          .fontSize(11)
          .fillColor('#1a1a1a')
          .text(title.toUpperCase(), { characterSpacing: 1.5 });
        drawDivider();
      };

      // ── Summary ─────────────────────────────────────────────────────────
      if (data.summary) {
        sectionTitle('Summary');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#333333')
          .text(data.summary, { lineGap: 2 });
      }

      // ── Work Experience ─────────────────────────────────────────────────
      if (data.workExperiences.length > 0) {
        sectionTitle('Work Experience');
        data.workExperiences.forEach((exp, i) => {
          if (i > 0) doc.moveDown(0.4);

          const period = formatPeriod(exp.startDate, exp.endDate, exp.isCurrent);

          doc
            .font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#1a1a1a')
            .text(exp.title, { continued: false });

          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor('#444444')
            .text(
              `${exp.company}${exp.location ? '  |  ' + exp.location : ''}  |  ${period}`
            );

          if (exp.description) {
            doc.moveDown(0.15);
            doc
              .font('Helvetica')
              .fontSize(9)
              .fillColor('#333333')
              .text(exp.description, {
                lineGap: 1.5,
                indent: 8,
              });
          }
        });
      }

      // ── Education ───────────────────────────────────────────────────────
      if (data.education.length > 0) {
        sectionTitle('Education');
        data.education.forEach((edu, i) => {
          if (i > 0) doc.moveDown(0.3);

          const degreeText = edu.field
            ? `${edu.degree} in ${edu.field}`
            : edu.degree;

          doc
            .font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#1a1a1a')
            .text(degreeText);

          const period = formatPeriod(edu.startDate, edu.endDate);
          const details = [edu.institution, period].filter(Boolean).join('  |  ');

          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor('#444444')
            .text(details);

          if (edu.gpa) {
            doc
              .font('Helvetica')
              .fontSize(9)
              .fillColor('#555555')
              .text(`GPA: ${edu.gpa}`);
          }
        });
      }

      // ── Skills ──────────────────────────────────────────────────────────
      if (data.skills.length > 0) {
        sectionTitle('Skills');
        const skillNames = data.skills.map((s) => s.name).filter(Boolean);
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#333333')
          .text(skillNames.join('  |  '), { lineGap: 2 });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
