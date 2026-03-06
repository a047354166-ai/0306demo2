import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { QuestionService } from '../../service/question.service';
import { AuthService } from '../../@service/authservice.service';

@Component({
  selector: 'app-only-read',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './only-read.component.html',
  styleUrl: './only-read.component.scss'
})
export class OnlyReadComponent implements OnInit {
  surveyTitle = '';
  startDate = '';
  endDate = '';
  questions: any[] = [];
  currentSurvey: any;

  constructor(
    private questionService: QuestionService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.questions = this.questionService.getQuestions();

    const info = this.questionService.getSurveyData();
    this.currentSurvey = info;

    if (info) {
      this.surveyTitle = info.title ?? '';
      this.startDate = info.startDate ?? '';
      this.endDate = info.endDate ?? '';
    }
  }

  onRevise() {
    this.router.navigate(['/add2'], { queryParams: { mode: 'edit' } });
  }

  onSave() {
  alert('問卷已暫存');
  this.router.navigate(['/front-table']);
}

  onPublish() {
    const publishedId = this.questionService.publishCurrentSurvey();

    if (!publishedId) {
      alert('發布失敗，請確認問卷資料是否完整');
      return;
    }

    alert('問卷已成功發布');
    this.router.navigate(['/table']);
  }

  goAdd2() {
    this.router.navigate(['/add2'], { queryParams: { mode: 'edit' } });
  }

  goTable() {
    this.router.navigate(['/table']);
  }

  logout() {
    this.authService.setLoginStatus(false);
    this.router.navigate(['/index']);
  }
}
