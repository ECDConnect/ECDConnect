import { Typography } from '@ecdlink/ui';
import { TitleStatusChip } from '../TitleStatusChip/title-status-chip';
import { ProgrammeRoutineSubItemProps } from './daily-routine-sub-item-info.types';

export const DailyRoutineSubItemInfo: React.FC<
  React.PropsWithChildren<ProgrammeRoutineSubItemProps>
> = ({ routineSubItem }) => {
  return (
    <div className={'mt-4 flex flex-col'}>
      <div className={'flex flex-row items-center justify-start'}>
        <div
          className={'flex flex-col items-center justify-center rounded-md'}
          style={{ backgroundColor: routineSubItem.imageBackgroundColor }}
        >
          <img src={routineSubItem.image} alt="routine item" />
        </div>
        <TitleStatusChip
          className={'ml-4'}
          timeSpan={routineSubItem.timeSpan}
          titleTypographyProps={{
            type: 'unspecified',
            fontSize: '16',
            color: 'textMid',
            text: `${routineSubItem.name}`,
          }}
        />
      </div>
      <Typography
        className={'mt-2'}
        type={'unspecified'}
        hasMarkup
        fontSize={'14'}
        color={'textMid'}
        text={routineSubItem.description}
      />
    </div>
  );
};
