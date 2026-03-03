import { Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';

@Directive({
  selector: "[appReveal]",
  standalone: true
})
export class RevealDirective {
  constructor(private el: ElementRef, private renderer: Renderer2) {
    this.renderer.setStyle(this.el.nativeElement, "opacity", "0");
    this.renderer.setStyle(this.el.nativeElement, "transform", "translateY(25px) scale(0.98)");
  }

  @HostListener("window:scroll", [])
  onScroll() {
    const rect = this.el.nativeElement.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      this.renderer.setStyle(this.el.nativeElement, "transition", "opacity 0.6s ease, transform 0.6s ease");
      this.renderer.setStyle(this.el.nativeElement, "opacity", "1");
      this.renderer.setStyle(this.el.nativeElement, "transform", "translateY(0) scale(1)");
    }
  }
}
