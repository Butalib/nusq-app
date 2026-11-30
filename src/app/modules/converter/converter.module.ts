import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { ConverterPage } from './converter.page';
import { ConverterRoutingModule } from './converter-routing.module';
import { TrustedHtmlPipe } from '../../core/pipes/trusted-html.pipe';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, ConverterRoutingModule],
  declarations: [ConverterPage, TrustedHtmlPipe],
})
export class ConverterModule { }
