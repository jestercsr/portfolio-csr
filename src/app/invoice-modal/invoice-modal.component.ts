import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapPrinterFill } from '@ng-icons/bootstrap-icons';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { QuoteOffer, DelayTier, RangeOption } from '../tarifs/tarifs.component';

type PromoCode = 'none' | 'nouveau' | 'micro';
 
interface BreakdownLine {
  label: string;
  amount: number;
}

@Component({
  selector: 'app-invoice-modal',
  imports: [FormsModule, CommonModule, NgIcon],
  templateUrl: './invoice-modal.component.html',
  styleUrl: './invoice-modal.component.css',
  standalone: true,
  providers: [
    provideIcons({
      bootstrapPrinterFill,
    }),
  ],
})
export class InvoiceModalComponent implements OnInit {
  public offer!: QuoteOffer;
  public provider: any = null;
  public client: any = {
    name: '',
    email: '',
    address: '',
  };
  public message: string = '';
  public today = new Date();
  public tva = 0;
  public invoiceNumber = '';

  public extraPages = 0;
  public extraTickets = 0;
  public selectedDelayIndex = 0;
  public promo: PromoCode = 'none';
 
  // ---- Champs pour les tarifs à la carte (unit-based) ----
  public jours = 1;
  public customPrice = 0;

  public rangeSelections: Record<string, boolean | number> = {};
 
  public readonly promoLabels: Record<PromoCode, string> = {
    none: 'Aucune',
    nouveau: 'Nouveau client (-10%)',
    micro: 'Micro-entreprise / Association (-35%)',
  };
  public readonly promoRates: Record<PromoCode, number> = {
    none: 0,
    nouveau: 0.10,
    micro: 0.35,
  };

  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    if (!this.provider) {
      this.provider = {
        company: 'Jester CESAR',
        addressLine1: '1O rue de Varennes',
        addressLine2: '95190 GOUSSAINVILLE',
        phone: '06 04 52 32 70',
        siret: '992 596 338 00010',
        email: 'jester.csr@gmail.com',
      };
    }

    if (this.offer.delays?.length) {
      const defaultIndex = this.offer.delays.findIndex((d) => d.isDefault);
      this.selectedDelayIndex = defaultIndex >= 0 ? defaultIndex : 0;
    }
 
    if (this.offer.unit === 'jour') {
      this.jours = this.offer.joursDefault ?? 1;
    }

    if (this.offer.rangeOptions?.length) {
      for (const opt of this.offer.rangeOptions) {
        if (opt.type === 'checkbox') this.rangeSelections[opt.id] = false;
        else if (opt.type === 'select') this.rangeSelections[opt.id] = opt.defaultChoiceIndex ?? 0;
        else if (opt.type === 'stepper') this.rangeSelections[opt.id] = 0;
      }
    } else if (this.offer.unit === 'range' || this.offer.unit === 'custom') {
      this.customPrice = this.offer.rangeMin ?? this.offer.prix;
    }
 
    if (!this.message) {
      this.message = `${this.offer.type}\n\n${(this.offer.details || []).slice(0, 3).join(', ')}`;
    }
    this.generateInvoiceNumber();
  }

  // ---- Steppers pages / tickets ----
  incPages() {
    if (!this.offer.pages) return;
    if (this.extraPages < this.offer.pages.maxExtra) this.extraPages++;
  }
  decPages() {
    if (this.extraPages > 0) this.extraPages--;
  }
  incTickets() {
    if (!this.offer.tickets) return;
    if (this.extraTickets < this.offer.tickets.maxExtra) this.extraTickets++;
  }
  decTickets() {
    if (this.extraTickets > 0) this.extraTickets--;
  }
  get selectedDelay(): DelayTier | null {
    return this.offer.delays?.[this.selectedDelayIndex] ?? null;
  }

  // ---- Options des tarifs "range" ----
  isRangeChecked(id: string): boolean {
    return !!this.rangeSelections[id];
  }
  getRangeSelectIndex(id: string): number {
    return (this.rangeSelections[id] as number) ?? 0;
  }
  getRangeStepperCount(id: string): number {
    return (this.rangeSelections[id] as number) ?? 0;
  }

  showGroupHeading(index: number): boolean {
    const opts = this.offer.rangeOptions ?? [];
    const group = opts[index]?.group;
    return !!group && (index === 0 || opts[index - 1].group !== group);
  }
  toggleRangeCheckbox(id: string) {
    this.rangeSelections[id] = !this.isRangeChecked(id);
  }
  setRangeSelect(id: string, index: number) {
    this.rangeSelections[id] = index;
  }
  incRangeStepper(opt: RangeOption) {
    const current = this.getRangeStepperCount(opt.id);
    if (current < (opt.max ?? 0)) this.rangeSelections[opt.id] = current + 1;
  }
  decRangeStepper(opt: RangeOption) {
    const current = this.getRangeStepperCount(opt.id);
    if (current > 0) this.rangeSelections[opt.id] = current - 1;
  }

  // ---- Calcul du détail de la facture ----
  get breakdown(): BreakdownLine[] {
    const lines: BreakdownLine[] = [];
 
    if (this.offer.delays?.length) {
      const tier = this.selectedDelay!;
      lines.push({ label: `${this.offer.type} — ${tier.label}`, amount: tier.price });
    } else if (this.offer.unit === 'jour') {
      lines.push({
        label: `${this.offer.type} (${this.jours} jour${this.jours > 1 ? 's' : ''} × ${this.offer.prix} €)`,
        amount: this.jours * this.offer.prix,
      });
    } else if (this.offer.rangeOptions?.length) {
      lines.push({ label: `${this.offer.type} — base`, amount: this.offer.rangeMin ?? this.offer.prix });
 
      for (const opt of this.offer.rangeOptions) {
        const sel = this.rangeSelections[opt.id];
 
        if (opt.type === 'checkbox' && sel) {
          lines.push({ label: opt.label, amount: opt.price ?? 0 });
        } else if (opt.type === 'select' && opt.choices?.length) {
          const idx = typeof sel === 'number' ? sel : opt.defaultChoiceIndex ?? 0;
          const choice = opt.choices[idx];
          if (choice && choice.price) {
            lines.push({ label: `${opt.label} — ${choice.label}`, amount: choice.price });
          }
        } else if (opt.type === 'stepper') {
          const count = typeof sel === 'number' ? sel : 0;
          if (count > 0) {
            lines.push({
              label: `${opt.label.replace(/\s*\(.*\)$/, '')} — ${count} × ${opt.unitPrice} €`,
              amount: count * (opt.unitPrice ?? 0),
            });
          }
        }
      }
    } else if (this.offer.unit === 'range' || this.offer.unit === 'custom') {
      lines.push({ label: this.offer.type, amount: this.customPrice });
    } else {
      lines.push({ label: this.offer.type, amount: this.offer.prix });
    }
 
    if (this.offer.pages && this.extraPages > 0) {
      lines.push({
        label: `${this.extraPages} page(s) supplémentaire(s) × ${this.offer.pages.pricePerExtra} €`,
        amount: this.extraPages * this.offer.pages.pricePerExtra,
      });
    }
 
    if (this.offer.tickets && this.extraTickets > 0) {
      lines.push({
        label: `${this.extraTickets} ticket(s) de maintenance supplémentaire(s) × ${this.offer.tickets.pricePerExtra} €`,
        amount: this.extraTickets * this.offer.tickets.pricePerExtra,
      });
    }
    return lines;
  }
 
  get subtotalBeforePromo(): number {
    return this.breakdown.reduce((sum, l) => sum + l.amount, 0);
  }
 
  get promoAmount(): number {
    return -(this.subtotalBeforePromo * this.promoRates[this.promo]);
  }
 
  get subtotal(): number {
    return this.subtotalBeforePromo + this.promoAmount;
  }
 
  get tvaAmount(): number {
    return (this.subtotal * this.tva) / 100;
  }
 
  get total(): number {
    return this.subtotal + this.tvaAmount;
  }

  close() {
    this.activeModal.dismiss();
  }

  generateInvoiceNumber() {
    const date = new Date();
    this.invoiceNumber = `${date.getFullYear()}-${
      date.getMonth() + 1
    }-${date.getDate()}-${Math.floor(Math.random() * 9000) + 1000}`;
  }

  printPDF() {
    const printContents = document.getElementById('invoice-preview')!.innerHTML;

    const popup = window.open('', '_blank', 'width=900,height=1000');
    popup!.document.open();
    popup!.document.write(`
    <html>
      <head>
        <title>Facture</title>
        <style>
          body {
            font-family: "Inter", sans-serif;
            padding: 40px;
            color: #1a1a1a;
            display: flex;
            flex-direction: column;
            min-height: 842px;
          }
          .invoice-notes {
            flex: none;
          }
          .h3 {
            font-size: calc(1.3rem + .6vw);
          }
          .h5 {
            font-size: 1.25rem;
          }
          .h1 .h2 .h3 .h4 .h5 .h6 {
            margin-top: 0;
            line-height: 1.2;
          }
          .fw-semibold {
            font-weight: 600;
          }
          .fw-bold {
            font-weight: bold;
          }
          .text-end {
            text-align: right!important;
          }
          .row {
            --bs-gutter-x: 1.5rem;
            --bs-gutter-y: 0;
            display: flex;
            flex-wrap: wrap;
            margin-top: calc(-1 * var(--bs-gutter-y));
            margin-right: calc(-.5 * var(--bs-gutter-x));
            margin-left: calc(-.5 * var(--bs-gutter-x));
          }
          .col-7 {
            flex: 0 0 auto;
            width: 58.33333333%;
          }
          .col-5 {
            flex: 0 0 auto;
            width: 41.66666667%;
          }
          .mt-auto {
            margin-top: auto!important;
          }
          .mt-3 {
            margin-top: 1rem!important;
          }
          .border {
            border: 1px solid !important;
          }
          .text-center {
            text-align: center!important;
          }
          .projet-modern {
            position: relative;
            color: #bdbdbd;
            line-height: 1.6;
          }
          .my-3 {
            margin-top: 1rem!important;
            margin-bottom: 1rem!important;
          }
          .small {
            font-size: 0.875rem!important;
          }
          img {
            max-width: 80px;
            height: auto;
            margin-bottom: 10px;
          }
          .align-middle {
            vertical-align: middle!important;
          }
          .table-invoice {
            width: 100%;
            border-collapse: collapse;
            font-size: 15px;
          }
          .table-invoice thead {
            text-align: left!important;
          }
          .table-invoice thead tr {
            padding: 4px 0px;
            border-bottom: 1px solid #ddd;
          }
          .table-invoice th {
            padding: 12px 0;
            font-weight: 600;
            margin-left: 5px;
            margin-right: 5px;
            background: #e6e6e6;
          }
          .table-invoice td {
            padding: 10px 0;
            border-bottom: 1px solid #eee;
          }
          .table-invoice .fw-bold td {
            border-top: 2px solid #ccc;
          }
          .table-invoice.table-sm td {
            padding: 6px 0;
          }
          .total {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            margin-top: 5px;
          }
          .table-total {
            width: 60%!important;
            text-align: right!important;
          }
          .table-total td {
            margin-top: .5rem;
            margin-bottom: .5rem;
          }
          .border-top {
            border-top: 1px solid !important;
          }
          .fs-5 {
            font-size: 1.25rem!important;
          }
          .padding-2 {
            padding: 0px 1rem;
          }
          hr {
            margin: 1rem 0;
            border: 0;
            border-top: 1px solid;
            color: inherit;
            opacity: .25;
          }
          footer {
            display: block;
            position: sticky;
          }         
          .bottom-0 {
            bottom: 0;
            top: 50%;
          }
        </style>
      </head>
      <body>
        ${printContents}
      </body>
    </html>
  `);
    popup!.document.close();
    popup!.print();
  }

  async downloadPDF() {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]);

    const width = page.getWidth();

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // HEADER BAR
    page.drawRectangle({
      x: 0,
      y: 800,
      width: width,
      height: 50,
      color: rgb(0.05, 0.05, 0.05),
    });

    page.drawText('Facture', {
      x: 40,
      y: 815,
      size: 22,
      font: bold,
      color: rgb(1, 1, 1),
    });

    page.drawText(this.invoiceNumber, {
      x: width - 160,
      y: 815,
      size: 12,
      font,
      color: rgb(1, 1, 1),
    });

    // PROVIDER BLOCK (Odoo style)
    page.drawText(this.provider.company, {
      x: 40,
      y: 750,
      size: 14,
      font: bold,
    });

    page.drawText(`${this.provider.addressLine1}`, {
      x: 40,
      y: 730,
      size: 11,
      font,
    });
    page.drawText(`${this.provider.addressLine2}`, {
      x: 40,
      y: 715,
      size: 11,
      font,
    });
    page.drawText(`${this.provider.phone}`, { x: 40, y: 700, size: 11, font });
    page.drawText(`${this.provider.email}`, { x: 40, y: 685, size: 11, font });

    // CLIENT SECTION (Stripe style card)
    page.drawRectangle({
      x: 300,
      y: 690,
      width: 250,
      height: 90,
      borderColor: rgb(0.6, 0.6, 0.6),
      borderWidth: 1.2,
    });

    page.drawText('Facturé à', {
      x: 315,
      y: 760,
      size: 13,
      font: bold,
    });

    page.drawText(`${this.client.name}`, { x: 315, y: 740, size: 11, font });
    page.drawText(`${this.client.address}`, { x: 315, y: 725, size: 11, font });
    page.drawText(`${this.client.email}`, { x: 315, y: 710, size: 11, font });

    /// TABLE HEADER
    page.drawRectangle({
      x: 40,
      y: 620,
      width: 515,
      height: 30,
      color: rgb(0.95, 0.95, 0.95),
    });

    const headerY = 630;

    page.drawText('Service', { x: 50, y: headerY, size: 12, font: bold });
    page.drawText('Prix', { x: 500, y: headerY, size: 12, font: bold });

    // Lignes dynamiques du détail (offre + options + promo)
    let y = 600;
    for (const line of this.breakdown) {
      page.drawText(line.label.slice(0, 70), { x: 50, y, size: 10, font });
      page.drawText(`${line.amount.toFixed(2)} €`, { x: 500, y, size: 10, font });
      y -= 18;
    }
    if (this.promo !== 'none') {
      page.drawText(`Remise — ${this.promoLabels[this.promo]}`, { x: 50, y, size: 10, font });
      page.drawText(`${this.promoAmount.toFixed(2)} €`, { x: 500, y, size: 10, font });
      y -= 18;
    }
 
    y -= 12;
    page.drawText('Sous-total :', { x: 400, y, size: 12, font });
    page.drawText(this.subtotal.toFixed(2) + ' €', { x: 500, y, size: 12, font });
    y -= 20;
    page.drawText(`TVA (${this.tva}%) :`, { x: 400, y, size: 12, font });
    page.drawText(this.tvaAmount.toFixed(2) + ' €', { x: 500, y, size: 12, font });
    y -= 24;
    page.drawText('TOTAL', { x: 400, y, size: 14, font: bold });
    page.drawText(this.total.toFixed(2) + ' €', { x: 500, y, size: 14, font: bold, color: rgb(0.15, 0.15, 0.15) });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(pdfBytes)], {
      type: 'application/pdf',
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = this.invoiceNumber + '.pdf';
    link.click();
  }
}
