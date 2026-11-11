export type SurveyMode = 'multiple-answers' | 'yes-no-unknow' | 'date-select';

export interface Survey {
  id: string;
  title: string;
  creator: {
    id: string;
    name: string;
  };
  creationDate: string;
  answers: SurveyAnswer[];
  mode: string;
}

export interface SurveyAnswer {
  id: string;
  label: string;
  answerers: Answerer[];
}

export interface Answerer {
  userId: string;
  username: string;
  answer: string;
}
