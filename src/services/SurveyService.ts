import { API, type ApiService } from '../api/Api.ts';
import type { Survey } from '../model/Survey.ts';

export class SurveyService {
  private api: ApiService;

  constructor(api: ApiService) {
    this.api = api;
  }

  findAllSurveys(): Promise<Survey[]> {
    return this.api.findAllSurveys();
  }

  saveSurvey(survey: Survey): Promise<Survey> {
    return this.api.updateSurvey(survey);
  }

  deleteSurvey(surveyId: string): Promise<void> {
    return this.api.deleteSurvey(surveyId);
  }
}

export const surveyService = new SurveyService(API);
