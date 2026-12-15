using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Models;
using ECDLink.DataAccessLayer.Context;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using HotChocolate.Types;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class HolidayMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Create)]
        public async Task<Holiday> AddHoliday(
            AuthenticationDbContext dbContext,
            DateTime day,
            string locale = HolidayLocale.SouthAfrica)
        {
            var holidayDay = day.Date;
            var normalizedLocale = HolidayLocale.Normalize(locale);
            var nextDay = holidayDay.AddDays(1);

            var exists = await dbContext.Holidays.AnyAsync(holiday =>
                holiday.Locale == normalizedLocale
                && holiday.Day >= holidayDay
                && holiday.Day < nextDay);

            if (exists)
            {
                throw new Exception("That date is already a public holiday.");
            }

            var holiday = new Holiday
            {
                Day = holidayDay,
                CheckedDate = DateTime.UtcNow,
                Locale = normalizedLocale
            };

            await dbContext.Holidays.AddAsync(holiday);
            await dbContext.SaveChangesAsync();

            return holiday;
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Delete)]
        public async Task<bool> DeleteHoliday(
            AuthenticationDbContext dbContext,
            Guid id)
        {
            var holiday = await dbContext.Holidays.FirstOrDefaultAsync(item => item.Id == id);

            if (holiday == null)
            {
                return false;
            }

            dbContext.Holidays.Remove(holiday);

            // Touch a remaining row so classroom apps see CheckedDate move forward and refetch.
            var sibling = await dbContext.Holidays
                .Where(item => item.Id != id)
                .OrderByDescending(item => item.CheckedDate)
                .FirstOrDefaultAsync();

            if (sibling != null)
            {
                sibling.CheckedDate = DateTime.UtcNow;
            }

            await dbContext.SaveChangesAsync();

            return true;
        }
    }
}
