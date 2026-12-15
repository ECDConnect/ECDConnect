using ECDLink.Abstractrions.Services;
using ECDLink.Core.Models;
using ECDLink.DataAccessLayer.Context;
using System;
using System.Collections.Generic;
using System.Linq;

namespace ECDLink.Development.Holidays
{
    public class HolidayServiceOverride : IHolidayService<Holiday>
    {
        private readonly AuthenticationDbContext _context;

        public HolidayServiceOverride(AuthenticationDbContext context)
        {
            _context = context;
        }

        public IEnumerable<Holiday> GetHolidays(int year, string locale = HolidayLocale.SouthAfrica)
        {
            var normalizedLocale = HolidayLocale.Normalize(locale);

            return _context.Holidays
                .Where(x => x.Day.Year == year && x.Locale == normalizedLocale)
                .OrderBy(x => x.Day)
                .ToList();
        }

        public IEnumerable<Holiday> GetHolidays(DateTime startDate, DateTime endDate, string locale = HolidayLocale.SouthAfrica)
        {
            var normalizedLocale = HolidayLocale.Normalize(locale);

            return _context.Holidays
                .Where(x => x.Locale == normalizedLocale && x.Day >= startDate && x.Day <= endDate)
                .OrderBy(x => x.Day)
                .ToList();
        }
    }
}
