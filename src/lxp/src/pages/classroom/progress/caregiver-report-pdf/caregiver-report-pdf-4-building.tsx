import { Divider, Typography } from '@ecdlink/ui';
import { format } from 'date-fns';
import { ChildProgressDetailedSkillObservation } from '@/models/progress/child-progress-report';
import { ProgressTrackingCategoryDto } from '@ecdlink/core';
import blueFaceImg from '@/assets/progress-reports/blue-face.png';
import { lightenColor } from '@/utils/common/color.utils';

export type ProgressCaregiverReportBuildingPageProps = {
  childFirstName: string;
  pageNumber: number;
  totalPages: number;
  reportingPeriodEndDate: Date;
  skillsByCategory: (ProgressTrackingCategoryDto & {
    skills: ChildProgressDetailedSkillObservation[];
  })[];
};

export const ProgressCaregiverReportBuildingPage: React.FC<
  React.PropsWithChildren<ProgressCaregiverReportBuildingPageProps>
> = ({
  childFirstName,
  pageNumber,
  totalPages,
  reportingPeriodEndDate,
  skillsByCategory,
}) => {
  return (
    <div
      className={'flex flex-col px-4 pb-4 pt-4'}
      style={{ height: '1100px' }}
    >
      <div className="mb-4 flex flex-row">
        <img src={blueFaceImg} className="mr-4 h-20 w-20" alt="blueFace" />
        <Typography
          type="h1"
          color="textDark"
          text={`Looking ahead, ${childFirstName} will build these skills`}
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
      {skillsByCategory
        .filter((x) => x.skills.some((y) => y.isNegative))
        .map((category) => (
          <div
            key={category.id}
            className="mb-2 mt-2 flex flex-col rounded-2xl rounded-sm border-2 p-4 pb-6  shadow-sm"
            style={{
              borderColor: category.color,
              backgroundColor: lightenColor(category.color, 95),
            }}
          >
            <div className="flex flex-row">
              <img
                src={category.imageUrl}
                className="mr-4 h-14 w-14"
                alt="category"
              />
              <Typography
                type="h3"
                color="textDark"
                text={category.name}
                className="mb-2"
              />
            </div>
            {category.skills
              .filter((x) => x.isNegative)
              .map((skill) => (
                <p
                  key={skill.skillId}
                  className="font-body text-textDark"
                  style={{ fontSize: '12px' }}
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
