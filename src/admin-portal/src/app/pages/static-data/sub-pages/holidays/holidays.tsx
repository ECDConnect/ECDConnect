import { useMutation, useQuery } from '@apollo/client';
import { NOTIFICATION, useDialog, useNotifications } from '@ecdlink/core';
import { AddHoliday, DeleteHoliday, HolidaysByYear } from '@ecdlink/graphql';
import { DialogPosition } from '@ecdlink/ui';
import { useState } from 'react';
import AlertModal from '../../../../components/dialog-alert/dialog-alert';
import { ContentLoader } from '../../../../components/content-loader/content-loader';
import { ToUtcDateString } from '../../../../utils/date-utils/date-utils';

type HolidayRow = {
  id: string;
  day: string;
  locale?: string | null;
};

const formatHoliday = (day: string) => {
  const [datePart] = day.split('T');
  const [year, month, date] = datePart.split('-').map(Number);

  return new Date(year, month - 1, date).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function HolidaysView({
  canCreate = false,
  canDelete = false,
}: {
  canCreate?: boolean;
  canDelete?: boolean;
}) {
  const dialog = useDialog();
  const { setNotification } = useNotifications();
  const [year, setYear] = useState(new Date().getFullYear());
  const [day, setDay] = useState('');
  const { data, loading, refetch } = useQuery(HolidaysByYear, {
    variables: { year },
    fetchPolicy: 'cache-and-network',
  });
  const [addHoliday, { loading: adding }] = useMutation(AddHoliday);
  const [deleteHoliday] = useMutation(DeleteHoliday);

  const rows: HolidayRow[] = [...(data?.holidaysByYear ?? [])].sort(
    (left, right) => left.day.localeCompare(right.day)
  );

  const showError = (title: string, error: unknown) => {
    const message =
      error instanceof Error ? error.message : 'Please try again.';
    setNotification({
      title,
      message,
      variant: NOTIFICATION.ERROR,
    });
  };

  const onAdd = async () => {
    if (!day) return;

    const [yearPart, monthPart, datePart] = day.split('-').map(Number);
    const holidayDay = ToUtcDateString(
      new Date(yearPart, monthPart - 1, datePart)
    );

    try {
      await addHoliday({
        variables: {
          day: holidayDay,
          locale: 'ZA',
        },
      });
      const addedYear = Number(day.slice(0, 4));
      setDay('');
      if (addedYear !== year) {
        setYear(addedYear);
      }
      await refetch({ year: addedYear });
      setNotification({
        title: 'Public holiday added',
        variant: NOTIFICATION.SUCCESS,
      });
    } catch (error) {
      showError('Could not add that public holiday', error);
    }
  };

  const onDelete = (holiday: HolidayRow) => {
    dialog({
      position: DialogPosition.Middle,
      render: (onSubmit, onCancel) => (
        <AlertModal
          title="Delete public holiday"
          message={`Remove ${formatHoliday(
            holiday.day
          )} from the public holiday list?`}
          onCancel={onCancel}
          onSubmit={() => {
            onSubmit();
            deleteHoliday({ variables: { id: holiday.id } })
              .then(() => {
                refetch();
                setNotification({
                  title: 'Public holiday removed',
                  variant: NOTIFICATION.SUCCESS,
                });
              })
              .catch((error) =>
                showError('Could not remove that public holiday', error)
              );
          }}
        />
      ),
    });
  };

  if (loading && !data) {
    return <ContentLoader />;
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-gray-600">
        Classroom programme planning and attendance skip these South African
        public holidays. Add next year&apos;s dates before January, including
        Good Friday, Family Day, and any Monday observed when a holiday falls on
        a Sunday.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm text-gray-700">
          Year
          <input
            type="number"
            min={2000}
            max={2100}
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="mt-1 rounded-md border border-gray-300 px-3 py-2"
          />
        </label>
        {canCreate && (
          <>
            <label className="flex flex-col text-sm text-gray-700">
              Date
              <input
                type="date"
                value={day}
                onChange={(event) => setDay(event.target.value)}
                className="mt-1 rounded-md border border-gray-300 px-3 py-2"
              />
            </label>
            <button
              type="button"
              onClick={onAdd}
              disabled={!day || adding}
              className="bg-secondary hover:bg-uiLight focus:ring-primary disabled:bg-primary disabled:hover:bg-primary inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add public holiday
            </button>
          </>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-600">
          No public holidays are saved for {year}.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-md border border-gray-200">
          {rows.map((holiday) => (
            <li
              key={holiday.id}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <span>{formatHoliday(holiday.day)}</span>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(holiday)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
