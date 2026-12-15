import { Divider, Typography } from '@ecdlink/ui';
import { format } from 'date-fns';
import { ChildProgressDetailedSkillObservation } from '@/models/progress/child-progress-report';
import { ProgressTrackingCategoryDto } from '@ecdlink/core';
import greenFaceImg from '@/assets/progress-reports/green-face.png';
import { lightenColor } from '@/utils/common/color.utils';

export type ProgressCaregiverReportSkillsPageProps = {
  childFirstName: string;
  skillsByCategory: (ProgressTrackingCategoryDto & {
    skills: ChildProgressDetailedSkillObservation[];
  })[];
  reportingPeriodEndDate: Date;
  pageNumber: number;
  totalPages: number;
};

export const ProgressCaregiverReportSkillsPage: React.FC<
  React.PropsWithChildren<ProgressCaregiverReportSkillsPageProps>
> = ({
  childFirstName,
  skillsByCategory,
  pageNumber,
  totalPages,
  reportingPeriodEndDate,
}) => {
  return (
    <div className={'flex flex-col px-4 pb-4'} style={{ height: '1100px' }}>
      <div className="mb-4 flex flex-row">
        <img src={greenFaceImg} className="mr-4 h-20 w-20" alt="greenFace" />
        <Typography
          type="h1"
          color="textDark"
          text={`${childFirstName} is doing well in these areas`}
          className="pt-5"
        />
        <div
          className={`bg-quatenary ml-auto mt-3 mt-6 flex flex-shrink-0 flex-row items-center justify-between rounded-full px-3 py-1`}
          style={{ height: 'fit-content', width: 'fit-content' }}
        >
          <Typography
            type="small"
            weight="bold"
            color="white"
            text={`${format(reportingPeriodEndDate, 'MMM yyy')}`}
            lineHeight={4}
            className="pb-3 text-center"
          />
        </div>
      </div>
      <Divider dividerType="dashed" className="mb-4" />

      {skillsByCategory.map((category) => (
        <div
          className="mb-2 mt-2 flex flex-col rounded-2xl rounded-sm border-2 p-4 pb-6 shadow-sm"
          style={{
            borderColor: category.color,
            backgroundColor: lightenColor(category.color, 95),
          }}
          key={category.id}
        >
          <div className="flex flex-row">
            <img
              src={category.imageUrl}
              className="white mr-4 h-14 w-14"
              alt={category.name}
            />
            <Typography
              type="h3"
              color="textDark"
              text={category.name}
              className="mb-2"
            />
          </div>
          {category.skills.every((x) => !x.isPositive) && (
            <Typography
              type="body"
              color="textDark"
              text={`${childFirstName} is still working on doing things in this area!`}
            />
          )}
          {category.skills
            .filter((x) => x.isPositive)
            .map((skill, index) => (
              <p
                className="font-small text-textDark"
                style={{ fontSize: '12px' }}
                key={index}
              >
                <span>&#8226;</span> {skill.skillDescription}
              </p>
            ))}
        </div>
      ))}
      <p
        className="font-body text-textDark ml-auto mt-auto"
        style={{ fontSize: '12px', fontWeight: 'bold' }}
      >
        {`Page ${pageNumber} of ${totalPages}`}
      </p>
    </div>
  );
};
