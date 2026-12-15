import {
  ProgrammeThemeDto,
  ProgrammeThemeDto as ProgrammeThemeModel,
  getAvatarColor,
  useDialog,
} from '@ecdlink/core';
import {
  ActionModal,
  BannerWrapper,
  Typography,
  DialogPosition,
  StackedList,
  UserAlertListDataItem,
} from '@ecdlink/ui';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import { useOnlineStatus } from '@hooks/useOnlineStatus';
import {
  programmeThemeSelectors,
  programmeThemeThunkActions,
} from '@store/content/programme-theme';
import ROUTES from '@routes/routes';
import ProgrammeWrapper from '../programme-dashboard/walkthrough/programme-wrapper';
import { ProgrammeThemeRouteState } from './programme-theme.types';
import {
  ClassDashboardRouteState,
  TabsItems,
} from '../../class-dashboard/class-dashboard.types';
import { classroomsSelectors } from '@/store/classroom';
import { ProgrammeTimingRouteState } from '../programme-timing/programme-timing.types';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { ProgrammeThemeActions } from '@/store/content/programme-theme/programme-theme.actions';
import { useAppContext } from '@/walkthrougContext';
import { dummyThemes } from '../programme-dashboard/walkthrough/dummy-content';
import { useAppDispatch } from '@/store';

const ProgrammeTheme: React.FC<React.PropsWithChildren<unknown>> = () => {
  const dialog = useDialog();

  const location = useLocation<ProgrammeThemeRouteState>();
  const history = useHistory();
  const { isOnline } = useOnlineStatus();

  const { setState, state } = useAppContext();

  const isWalkthrough = state?.run;
  const classroomGroup = useSelector(
    classroomsSelectors.getClassroomGroupById(location.state.classroomGroupId)
  );
  const programmeThemes = useSelector(
    programmeThemeSelectors.getProgrammeThemes
  );

  const themes = isWalkthrough ? dummyThemes : programmeThemes;

  const { isLoading } = useThunkFetchCall(
    'programmeThemeData',
    ProgrammeThemeActions.GET_PROGRAMME_THEMES
  );

  const appDispatch = useAppDispatch();

  useEffect(() => {
    const locale = 'en-za';
    if (isOnline) {
      appDispatch(programmeThemeThunkActions.getProgrammeThemes({ locale }));
    }
  }, [appDispatch, isOnline]);

  useEffect(() => {
    if (!location.state?.classroomGroupId) {
      history.push(ROUTES.CLASSROOM.ROOT, {
        activeTabIndex: TabsItems.ACTIVITES,
      } as ClassDashboardRouteState);
    }
  }, [history, location.state?.classroomGroupId]);

  const handleBack = () => {
    history.push(
      ROUTES.CLASSROOM.ACTIVITIES.PROGRAMME_DASHBOARD.ROOT.replace(
        ':classroomGroupId',
        location.state.classroomGroupId
      )
    );
  };

  const handleDialog = () => {
    dialog({
      position: DialogPosition.Middle,
      color: 'bg-white',
      render: (onSubmit, onCancel) => {
        return (
          <ActionModal
            title="Themes"
            icon={'InformationCircleIcon'}
            iconColor={'infoDark'}
            iconBorderColor={'infoBb'}
            actionButtons={[
              {
                text: 'Close',
                colour: 'primary',
                onClick: () => onSubmit(),
                type: 'filled',
                textColour: 'white',
                leadingIcon: 'XIcon',
              },
            ]}
          >
            <Typography
              type="markdown"
              fontSize={'16'}
              text={
                `It is helpful to plan your weeks or months by theme. Observe and listen to the children in your programme and choose themes that they are interested in.<br><br>
                We have provided ` +
                themes.length +
                ` themes with activities planned for 20 days.<br><br>
                You are welcome to change activities or create your own to match your children's interests, the time of the year, or other things happening around you.`
              }
              color={'textDark'}
              className="font-h1 text-textMid mb-2 text-center text-base font-normal"
            />
          </ActionModal>
        );
      },
    });
  };

  const handelThemeSelected = (theme: ProgrammeThemeModel) => {
    setState({ stepIndex: 2 });
    history.push(ROUTES.PROGRAMMES.TIMING, {
      ...location.state,
      theme,
      classroomGroupId: classroomGroup?.id,
    } as ProgrammeTimingRouteState);
  };

  // The image URL is handed to the avatar as-is. The avatar renders it as a CSS
  // background, which is a no-cors load, so it works with the opaque responses
  // the service worker serves for blob storage. Fetching it to base64 here
  // would be a cors request, which the service worker cannot fulfil.
  const themeList: UserAlertListDataItem[] = [...themes]
    .sort((a, b) => (a.name > b.name ? 1 : -1))
    .map((theme: ProgrammeThemeDto) => {
      const imageUrl = theme.imageUrl?.trim();

      return {
        title: theme.name,
        profileText: theme.name.slice(0, 2).toUpperCase(),
        alertSeverity: 'none',
        avatarColor: !!theme.color
          ? theme.color
          : !!imageUrl
          ? 'transparent'
          : getAvatarColor(),
        // Falls back to the initials avatar when there is no usable image.
        profileDataUrl: imageUrl,
        themeLogo: theme.themeLogo,
        hideAlertSeverity: true,
        onActionClick: () => handelThemeSelected(theme),
      };
    });

  return (
    <BannerWrapper
      isLoading={!isWalkthrough && isLoading}
      showBackground={false}
      size="medium"
      renderBorder={true}
      title="Choose a theme"
      color={'primary'}
      onBack={handleBack}
      displayHelp={true}
      onHelp={handleDialog}
      displayOffline={!isOnline}
      className="p-4 pt-6"
    >
      <ProgrammeWrapper />
      <Typography
        type="h1"
        text={`Choose a theme for ${classroomGroup?.name}`}
        color={'primary'}
        className="mb-4"
      />
      <div id="walkthrough-nature-theme">
        <StackedList
          className="flex flex-col gap-1"
          type="UserAlertList"
          listItems={themeList}
        />
      </div>
    </BannerWrapper>
  );
};

export default ProgrammeTheme;
