import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { QuestionService } from '../../service/question.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-fill-survey',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fill-survey.component.html',
  styleUrl: './fill-survey.component.scss'
})
export class FillSurveyComponent implements OnInit {
  surveyId: string | null = null;
  surveyTitle = '';
  startDate = '';
  endDate = '';
  questions: any[] = [];

  userName = '';
  userPhone = '';
  userEmail = '';
  userAge = '';

  validationErrors: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private questionService: QuestionService
  ) {}

  ngOnInit() {
    this.surveyId = this.route.snapshot.paramMap.get('id');

    const info = this.questionService.getSurveyData();
    if (info) {
      this.surveyTitle = info.title ?? '';
      this.startDate = info.startDate ?? '';
      this.endDate = info.endDate ?? '';
    }

    this.questions = (this.questionService.getQuestions() || []).map((q: any) => ({
      ...q,
      answer: q.type === '多選題' ? [] : ''
    }));
  }

  onCancel() {
    if (!confirm('確定要清空所有已填寫的資料嗎？')) return;

    this.userName = '';
    this.userPhone = '';
    this.userEmail = '';
    this.userAge = '';
    this.validationErrors = [];

    this.questions.forEach(q => {
      q.answer = q.type === '多選題' ? [] : '';
    });
  }

  onCheckboxChange(question: any, option: string, event: Event) {
    const target = event.target as HTMLInputElement;

    if (!Array.isArray(question.answer)) {
      question.answer = [];
    }

    if (target.checked) {
      if (!question.answer.includes(option)) {
        question.answer.push(option);
      }
    } else {
      question.answer = question.answer.filter((val: string) => val !== option);
    }
  }

  onConfirm() {
    const errors: string[] = [];

    if (!this.userName.trim()) {
      errors.push('請輸入名稱');
    }

    if (this.userEmail && !this.isValidEmail(this.userEmail)) {
      errors.push('信箱格式不正確');
    }

    if (this.userPhone && !this.isValidPhone(this.userPhone)) {
      errors.push('手機格式不正確，請輸入 09 開頭的 10 碼手機號碼');
    }

    if (this.userAge && !this.isValidAge(this.userAge)) {
      errors.push('年齡格式不正確');
    }

    this.questions.forEach((q, index) => {
      if (!q.required) return;

      const noAnswer =
        q.type === '多選題'
          ? !Array.isArray(q.answer) || q.answer.length === 0
          : !q.answer || !String(q.answer).trim();

      if (noAnswer) {
        errors.push(`第 ${index + 1} 題尚未填寫`);
      }
    });

    this.validationErrors = errors;

    if (this.validationErrors.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const submitData = {
  surveyId: this.surveyId,
  surveyTitle: this.surveyTitle,
  startDate: this.startDate,
  endDate: this.endDate,
  respondent: {
    name: this.userName.trim(),
    phone: this.userPhone.trim(),
    email: this.userEmail.trim(),
    age: this.userAge
  },
  questions: this.questions.map((q, index) => ({
    no: index + 1,
    title: q.title,
    type: q.type,
    required: q.required,
    answer: Array.isArray(q.answer) ? q.answer.join(', ') : (q.answer || '')
  }))
};

    this.router.navigate(['/survey-result'], {
      state: { data: submitData }
    });
  }

  clearErrors() {
    this.validationErrors = [];
  }

  isQuestionInvalid(q: any): boolean {
    if (!q.required) return false;

    if (q.type === '多選題') {
      return !Array.isArray(q.answer) || q.answer.length === 0;
    }

    return !q.answer || !String(q.answer).trim();
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidPhone(phone: string): boolean {
    return /^09\d{8}$/.test(phone);
  }

  private isValidAge(age: string): boolean {
    const n = Number(age);
    return Number.isInteger(n) && n > 0 && n <= 120;
  }
}
