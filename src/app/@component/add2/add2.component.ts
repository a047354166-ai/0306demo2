import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { QuestionService } from '../../service/question.service';
import { AuthService } from '../../@service/authservice.service';

@Component({
  selector: 'app-add2',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule],
  templateUrl: './add2.component.html',
  styleUrl: './add2.component.scss'
})
export class Add2Component implements OnInit {
  questionTitle = '';
  isRequired = false;
  currentType = '單選題';
  isEditMode = false;

  options: string[] = [''];
  savedQuestions: any[] = [];

  surveyTitle = '';
  startDate = '';
  endDate = '';

  private editingIndex: number | null = null;

  constructor(
    private questionService: QuestionService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const mode = this.route.snapshot.queryParamMap.get('mode');
    this.isEditMode = (mode === 'edit');

    const surveyId = this.route.snapshot.queryParamMap.get('id');
    if (surveyId) {
      this.questionService.loadPublishedSurveyToDraft(Number(surveyId));
    }

    const info = this.questionService.getSurveyData();
    if (info) {
      this.surveyTitle = info.title ?? '';
      this.startDate = info.startDate ?? '';
      this.endDate = info.endDate ?? '';
    }

    this.savedQuestions = [...(this.questionService.getQuestions() ?? [])];
    this.savedQuestions = this.savedQuestions.map((q: any, i: number) => ({
      ...q,
      id: i + 1
    }));
  }

  setType(type: string) {
    this.currentType = type;
    if (type === '簡答題') {
      this.options = [''];
    }
  }

  addOption() {
    this.options.push('');
  }

  removeOption(index: number) {
    if (this.options.length > 1) {
      this.options.splice(index, 1);
    } else {
      alert('至少要有一個選項！');
    }
  }

  saveQuestion() {
    const title = (this.questionTitle || '').trim();
    if (!title) {
      alert('請輸入題目！');
      return;
    }

    const newQ = {
      id: 0,
      title,
      type: this.currentType,
      required: this.isRequired,
      options: this.currentType === '簡答題'
        ? []
        : [...this.options].map(opt => (opt || '').trim()).filter(opt => opt !== '')
    };

    if (this.editingIndex !== null) {
      this.savedQuestions[this.editingIndex] = {
        ...this.savedQuestions[this.editingIndex],
        ...newQ
      };
      this.editingIndex = null;
    } else {
      this.savedQuestions.push(newQ);
    }

    this.savedQuestions = this.savedQuestions.map((q: any, i: number) => ({
      ...q,
      id: i + 1
    }));

    this.questionService.setQuestions([...this.savedQuestions]);

    this.questionTitle = '';
    this.isRequired = false;
    this.currentType = '單選題';
    this.options = [''];
  }

  deleteRow(index: number) {
    this.savedQuestions.splice(index, 1);

    this.savedQuestions = this.savedQuestions.map((q: any, i: number) => ({
      ...q,
      id: i + 1
    }));

    this.questionService.setQuestions([...this.savedQuestions]);
  }

  editQuestion(i: number) {
    const q = this.savedQuestions[i];
    this.editingIndex = i;
    this.questionTitle = q.title;
    this.currentType = q.type;
    this.isRequired = q.required;
    this.options = q.options && q.options.length ? [...q.options] : [''];
  }

  onSend() {
    this.questionService.setQuestions([...this.savedQuestions]);
    this.router.navigate(['/only-read']);
  }

  goPreview() {
    this.questionService.setQuestions([...this.savedQuestions]);
    this.router.navigate(['/only-read']);
  }

  goTable() {
    this.router.navigate(['/table']);
  }

  logout() {
    this.authService.setLoginStatus(false);
    this.router.navigate(['/index']);
  }
}
