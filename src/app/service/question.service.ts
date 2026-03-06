import { Injectable } from '@angular/core';

export interface PeriodicElement {
  id: number;              // 新增真正的唯一 id
  name: string;
  position: number;
  state: string;
  startDate: string;
  endDate1?: string;
  operate: string;
  result: string;
  selected?: boolean;
}

export interface SurveyQuestion {
  id: number;
  title: string;
  type: string;
  required: boolean;
  options: string[];
}

export interface PublishedSurvey {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  questions: SurveyQuestion[];
  state: string;
}

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private tableData: PeriodicElement[] = [
    { id: 1, position: 1, name: 'Hydrogen', state: '進行中', startDate: '2024-06-01', endDate1: '2024-06-08', operate: '編輯', result: '' },
    { id: 2, position: 2, name: 'Helium', state: '尚未開始', startDate: '2024-06-02', endDate1: '2024-06-09', operate: '編輯', result: '' },
    { id: 3, position: 3, name: 'Lithium', state: '已結束', startDate: '2024-06-03', endDate1: '2024-06-10', operate: '查看', result: '結果' },
    { id: 4, position: 4, name: 'Beryllium', state: '已結束', startDate: '2024-06-04', endDate1: '2024-06-11', operate: '查看', result: '結果' },
    { id: 5, position: 5, name: 'Boron', state: '已結束', startDate: '2024-06-05', endDate1: '2024-06-12', operate: '編輯', result: '' },
  ];

  private surveyData = {
    id: 0,                 // 新增：草稿也記 id
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    questions: [] as SurveyQuestion[]
  };

  // 已發布完整問卷
  private publishedSurveys: PublishedSurvey[] = [];

  constructor() {}

  // ===== table =====
  getTableData() {
    return this.tableData;
  }

  addSurveyToTable(newSurvey: PeriodicElement) {
    this.tableData.push(newSurvey);
  }

  updateSurveyInTable(updatedSurvey: PeriodicElement) {
    const index = this.tableData.findIndex(item => item.id === updatedSurvey.id);
    if (index !== -1) {
      this.tableData[index] = updatedSurvey;
    }
  }

  // ===== draft =====
  setBasicInfo(title: string, desc: string, start: string, end: string) {
    this.surveyData.title = title;
    this.surveyData.description = desc;
    this.surveyData.startDate = start;
    this.surveyData.endDate = end;
  }

  setQuestions(questions: SurveyQuestion[]) {
    this.surveyData.questions = questions;
  }

  getQuestions() {
    return this.surveyData.questions;
  }

  getSurveyData() {
    return this.surveyData;
  }

  setDraftId(id: number) {
    this.surveyData.id = id;
  }

  clearDraft() {
    this.surveyData = {
      id: 0,
      title: '',
      description: '',
      startDate: '',
      endDate: '',
      questions: []
    };
  }

  // ===== published =====
  publishCurrentSurvey(): number {
    const draft = this.surveyData;

    if (!draft.title) return 0;

    // 判斷是新增還是編輯既有問卷
    if (draft.id && this.publishedSurveys.some(s => s.id === draft.id)) {
      const updatedSurvey: PublishedSurvey = {
        id: draft.id,
        title: draft.title,
        description: draft.description,
        startDate: draft.startDate,
        endDate: draft.endDate,
        questions: [...draft.questions],
        state: this.calculateState(draft.startDate, draft.endDate)
      };

      const surveyIndex = this.publishedSurveys.findIndex(s => s.id === draft.id);
      this.publishedSurveys[surveyIndex] = updatedSurvey;

      this.updateSurveyInTable({
        id: updatedSurvey.id,
        position: updatedSurvey.id,
        name: updatedSurvey.title,
        state: updatedSurvey.state,
        startDate: updatedSurvey.startDate,
        endDate1: updatedSurvey.endDate,
        operate: '編輯',
        result: updatedSurvey.state === '已結束' ? '結果' : ''
      });

      return updatedSurvey.id;
    }

    // 新增發布
    const newId = this.tableData.length > 0
      ? Math.max(...this.tableData.map(x => x.id)) + 1
      : 1;

    const newSurvey: PublishedSurvey = {
      id: newId,
      title: draft.title,
      description: draft.description,
      startDate: draft.startDate,
      endDate: draft.endDate,
      questions: [...draft.questions],
      state: this.calculateState(draft.startDate, draft.endDate)
    };

    this.publishedSurveys.push(newSurvey);

    this.addSurveyToTable({
      id: newId,
      position: newId,
      name: newSurvey.title,
      state: newSurvey.state,
      startDate: newSurvey.startDate,
      endDate1: newSurvey.endDate,
      operate: '編輯',
      result: newSurvey.state === '已結束' ? '結果' : ''
    });

    this.surveyData.id = newId;
    return newId;
  }

  getPublishedSurveyById(id: number): PublishedSurvey | undefined {
    return this.publishedSurveys.find(s => s.id === id);
  }

  loadPublishedSurveyToDraft(id: number) {
    const survey = this.getPublishedSurveyById(id);
    if (!survey) return;

    this.surveyData = {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      startDate: survey.startDate,
      endDate: survey.endDate,
      questions: survey.questions.map(q => ({ ...q }))
    };
  }

  private calculateState(start: string, end: string): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(start);
    const endDate = new Date(end);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    if (today < startDate) return '尚未開始';
    if (today >= startDate && today <= endDate) return '進行中';
    return '已結束';
  }
}
