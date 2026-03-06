import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { QuestionService } from '../../service/question.service';

@Component({
  selector: 'app-front-table',
  standalone: true,
  imports: [MatPaginatorModule, MatTableModule, MatIconModule, FormsModule, CommonModule],
  templateUrl: './front-table.component.html',
  styleUrl: './front-table.component.scss'
})
export class FrontTableComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['position', 'name', 'state', 'start', 'end', 'fillIn'];
  dataSource = new MatTableDataSource<PeriodicElement>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  inputData = '';
  startDate = '';
  endDate = '';

  constructor(
    private questionService: QuestionService,
    private router: Router
  ) {}

  ngOnInit() {
    const dummyData = ELEMENT_DATA.map(item => ({
      ...item,
      state: this.calculateState(item.start, item.end)
    }));

    const newSurveys = this.questionService.getTableData();

    const formattedNewSurveys: PeriodicElement[] = newSurveys.map((item: any) => ({
      position: item.position ?? item.id ?? 0,
      name: item.name ?? item.title ?? '',
      state: this.normalizeState(item.state, item.startDate || item.start, item.endDate1 || item.endDate || item.end),
      start: item.start || item.startDate || '',
      end: item.end || item.endDate || item.endDate1 || '',
      fillIn: '填寫'
    }));

    this.dataSource.data = [...dummyData, ...formattedNewSurveys];

    this.dataSource.filterPredicate = (data: PeriodicElement, filter: string) => {
      const searchTerms = JSON.parse(filter);

      const matchName =
        !searchTerms.name ||
        data.name.toLowerCase().includes(searchTerms.name.toLowerCase());

      const matchStart =
        !searchTerms.start || data.start >= searchTerms.start;

      const matchEnd =
        !searchTerms.end || data.end <= searchTerms.end;

      return matchName && matchStart && matchEnd;
    };
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  search() {
    const filterValue = {
      name: this.inputData.trim(),
      start: this.startDate,
      end: this.endDate
    };

    this.dataSource.filter = JSON.stringify(filterValue);

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  clearSearch() {
    this.inputData = '';
    this.startDate = '';
    this.endDate = '';
    this.search();
  }

  getStateColor(state: string): string {
    switch (state) {
      case '完成':
        return '#4caf50';
      case '進行中':
        return '#2196f3';
      case '未開始':
        return '#9e9e9e';
      default:
        return '#000000';
    }
  }

  goToFillSurvey(element: PeriodicElement) {
    if (element.state !== '進行中') {
      alert('此問卷目前非開放期間，無法填寫！');
      return;
    }

    this.router.navigate(['/fill-survey']);
  }

  private calculateState(start: string, end: string): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(start);
    const endDate = new Date(end);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    if (today < startDate) return '未開始';
    if (today > endDate) return '完成';
    return '進行中';
  }

  private normalizeState(state: string, start: string, end: string): string {
    if (state === '尚未開始') return '未開始';
    if (state === '已結束') return '完成';
    if (state === '進行中') return '進行中';

    return this.calculateState(start, end);
  }
}

export interface PeriodicElement {
  position: number;
  name: string;
  state: string;
  start: string;
  end: string;
  fillIn: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  { position: 1, name: 'Hydrogen', state: '完成', start: '2026-03-01', end: '2026-03-08', fillIn: '填寫' },
  { position: 2, name: 'Helium', state: '完成', start: '2024-01-11', end: '2024-01-20', fillIn: '填寫' },
  { position: 3, name: 'Lithium', state: '未開始', start: '2024-01-21', end: '2024-01-30', fillIn: '填寫' },
  { position: 4, name: 'Beryllium', state: '進行中', start: '2024-02-01', end: '2024-02-10', fillIn: '填寫' },
  { position: 5, name: 'Boron', state: '完成', start: '2024-02-11', end: '2024-02-20', fillIn: '填寫' },
  { position: 6, name: 'Carbon', state: '未開始', start: '2024-02-21', end: '2024-02-28', fillIn: '填寫' },
  { position: 7, name: 'Nitrogen', state: '進行中', start: '2024-03-01', end: '2024-03-10', fillIn: '填寫' },
  { position: 8, name: 'Oxygen', state: '完成', start: '2024-03-11', end: '2024-03-20', fillIn: '填寫' },
  { position: 9, name: 'Fluorine', state: '未開始', start: '2024-03-21', end: '2024-03-30', fillIn: '填寫' },
  { position: 10, name: 'Neon', state: '進行中', start: '2024-03-31', end: '2024-04-10', fillIn: '填寫' },
  { position: 11, name: 'Sodium', state: '完成', start: '2024-04-11', end: '2024-04-20', fillIn: '填寫' },
  { position: 12, name: 'Magnesium', state: '未開始', start: '2024-04-21', end: '2024-04-30', fillIn: '填寫' },
  { position: 13, name: 'Aluminum', state: '進行中', start: '2024-05-01', end: '2024-05-10', fillIn: '填寫' },
  { position: 14, name: 'Silicon', state: '完成', start: '2024-05-11', end: '2024-05-20', fillIn: '填寫' },
  { position: 15, name: 'Phosphorus', state: '未開始', start: '2024-05-21', end: '2024-05-30', fillIn: '填寫' },
  { position: 16, name: 'Sulfur', state: '進行中', start: '2024-06-01', end: '2024-06-10', fillIn: '填寫' },
  { position: 17, name: 'Chlorine', state: '完成', start: '2024-06-11', end: '2024-06-20', fillIn: '填寫' },
  { position: 18, name: 'Argon', state: '未開始', start: '2024-06-21', end: '2024-06-30', fillIn: '填寫' },
  { position: 19, name: 'Potassium', state: '進行中', start: '2024-07-01', end: '2024-07-10', fillIn: '填寫' },
  { position: 20, name: 'Calcium', state: '完成', start: '2024-07-11', end: '2024-07-20', fillIn: '填寫' }
];
