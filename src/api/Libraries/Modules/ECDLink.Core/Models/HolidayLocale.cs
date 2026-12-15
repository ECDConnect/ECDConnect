using System;

namespace ECDLink.Core.Models
{
    public static class HolidayLocale
    {
        public const string SouthAfrica = "ZA";

        public static string Normalize(string locale)
        {
            if (string.IsNullOrWhiteSpace(locale))
            {
                return SouthAfrica;
            }

            if (locale.Equals(SouthAfrica, StringComparison.OrdinalIgnoreCase)
                || locale.Equals("en-za", StringComparison.OrdinalIgnoreCase))
            {
                return SouthAfrica;
            }

            return locale;
        }
    }
}
