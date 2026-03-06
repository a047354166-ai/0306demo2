import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../component/sidebar/sidebar.component';
import { Router } from '@angular/router';
import { QuestionService } from '../../service/question.service';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [FormsModule, CommonModule, SidebarComponent],
  templateUrl: './add.component.html',
  styleUrl: './add.component.scss'
})
export class AddComponent implements OnInit {
  surveyName = '';
  surveyDesc = '';
  startDate = '';
  endDate = '';
  errorMessages: string[] = [];

  constructor(
    private router: Router,
    private questionService: QuestionService
  ) {}

  ngOnInit() {
    const info = this.questionService.getSurveyData();
    if (info) {
      this.surveyName = info.title ?? '';
      this.surveyDesc = info.description ?? '';
      this.startDate = info.startDate ?? '';
      this.endDate = info.endDate ?? '';
    }
  }

  onNext() {
    this.errorMessages = [];

    const name = this.surveyName.trim();
    const desc = this.surveyDesc.trim();
    const start = this.startDate;
    const end = this.endDate;

    if (!name) this.errorMessages.push('問卷名稱尚未填寫');
    if (!desc) this.errorMessages.push('問卷說明尚未填寫');
    if (!start) this.errorMessages.push('開始日期尚未選擇');
    if (!end) this.errorMessages.push('結束日期尚未選擇');

    if (start && end && end < start) {
      this.errorMessages.push('結束日期必須在開始日期之後');
    }

    if (this.errorMessages.length > 0) return;

    this.questionService.setBasicInfo(name, desc, start, end);
    this.router.navigate(['/add2']);
  }

  closeModal() {
    this.errorMessages = [];
  }

  onCancel() {
    this.surveyName = '';
    this.surveyDesc = '';
    this.startDate = '';
    this.endDate = '';
    this.errorMessages = [];
  }

  onStartDateChange() {
    if (!this.startDate) return;

    const date = new Date(this.startDate);
    date.setDate(date.getDate() + 7);

    const y = date.getFullYear();
    const m = ('0' + (date.getMonth() + 1)).slice(-2);
    const d = ('0' + date.getDate()).slice(-2);
    const autoEnd = `${y}-${m}-${d}`;

    if (!this.endDate || this.endDate < this.startDate) {
      this.endDate = autoEnd;
    }
  }
}
