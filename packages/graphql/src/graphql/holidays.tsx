import { gql } from '@apollo/client';

export const HolidaysByYear = gql`
  query HolidaysByYear($year: Int!) {
    holidaysByYear(year: $year) {
      id
      day
      locale
    }
  }
`;

export const AddHoliday = gql`
  mutation AddHoliday($day: DateTime!, $locale: String) {
    addHoliday(day: $day, locale: $locale) {
      id
      day
      locale
    }
  }
`;

export const DeleteHoliday = gql`
  mutation DeleteHoliday($id: UUID!) {
    deleteHoliday(id: $id)
  }
`;
