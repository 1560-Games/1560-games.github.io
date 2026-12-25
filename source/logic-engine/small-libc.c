/*
  1560 Games, Copyright (C) 2026 the 1560 Games contributors
  SPDX-License-Identifier: GPL-3.0-or-later (free software, see LICENSE.txt)

  small-libc.c: short versions of a few functions of C itself: sprintf, sscanf and atof.
  The standard ones can do a lot that the puzzles never use, and would take a quarter of the room in every
  puzzle. These know only what the puzzles need, and stop with a message at anything else.
*/
#include <stdarg.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

void fatal(const char *format, ...);

/* A failed check in the puzzle code ends up here */
void __assert_fail(const char *check, const char *file, int line, const char *function) { fatal(check); __builtin_trap(); }

static char *write_number(char *to, unsigned long number, unsigned base, bool minus, int width, char fill)
{
    char digits[24];
    int n = 0;
    do digits[n++] = "0123456789abcdef"[number % base]; while (number /= base);
    if (minus && fill == '0') { *to++ = '-'; width--; minus = false; }
    for (width -= n + minus; width > 0; width--) *to++ = fill;
    if (minus) *to++ = '-';
    while (n) *to++ = digits[--n];
    return to;
}

/* Knows %d %i %u %x %c %s %g and %%, with a width such as %02d or %*s, and a longest length such as %.8s.
   %g gives at most six decimals, and no powers of ten. */
int vsprintf(char *start, const char *format, va_list values)
{
    char *to = start;
    for (; *format; format++) {
        char fill = ' ';
        int width = 0, longest = 1 << 30;
        bool is_long = false;
        if (*format != '%') { *to++ = *format; continue; }
        format++;
        if (*format == '0') { fill = '0'; format++; }
        if (*format == '*') { width = va_arg(values, int); format++; }
        while (*format >= '0' && *format <= '9') width = width * 10 + *format++ - '0';
        if (*format == '.') {
            format++;
            if (*format == '*') { longest = va_arg(values, int); format++; }
            else for (longest = 0; *format >= '0' && *format <= '9'; format++) longest = longest * 10 + *format - '0';
        }
        while (*format == 'l' || *format == 'z') { is_long = true; format++; }
        switch (*format) {
          case 'd': case 'i': {
            long number = is_long ? va_arg(values, long) : va_arg(values, int);
            to = write_number(to, number < 0 ? -(unsigned long)number : (unsigned long)number, 10, number < 0, width, fill);
            break;
          }
          case 'u': case 'x': {
            unsigned long number = is_long ? va_arg(values, unsigned long) : va_arg(values, unsigned int);
            to = write_number(to, number, *format == 'x' ? 16 : 10, false, width, fill);
            break;
          }
          case 'g': {
            double number = va_arg(values, double);
            unsigned long whole, part;
            if (number < 0) { *to++ = '-'; number = -number; }
            whole = (unsigned long)number;
            part = (unsigned long)((number - whole) * 1000000 + .5);
            if (part >= 1000000) { whole++; part = 0; }
            to = write_number(to, whole, 10, false, 0, ' ');
            if (part) {
                *to++ = '.';
                to = write_number(to, part, 10, false, 6, '0');
                while (to[-1] == '0') to--;
            }
            break;
          }
          case 's': {
            const char *text = va_arg(values, const char *);
            int length = 0;
            while (length < longest && text[length]) length++;
            for (; width > length; width--) *to++ = ' ';
            memcpy(to, text, length);
            to += length;
            break;
          }
          case 'c': *to++ = (char)va_arg(values, int); break;
          case '%': *to++ = '%'; break;
          default: fatal("small-libc.c: sprintf does not know this format");
        }
    }
    *to = '\0';
    return to - start;
}
int sprintf(char *to, const char *format, ...)
{
    va_list values;
    int length;
    va_start(values, format);
    length = vsprintf(to, format, values);
    va_end(values);
    return length;
}

/* Knows %d, %ld, %x, %c and %n, with a width such as %2x. (In WebAssembly a long is as big as an int.) Returns how many numbers it found. */
int sscanf(const char *text, const char *format, ...)
{
    const char *start = text;
    int found = 0;
    va_list places;
    va_start(places, format);
    for (; *format; format++) {
        int width = 0, base = 10, digits = 0, *place;
        unsigned number = 0;
        bool minus = false;
        if (*format != '%') {
            if (*format != *text) break;
            text++;
            continue;
        }
        format++;
        while (*format >= '0' && *format <= '9') width = width * 10 + *format++ - '0';
        if (*format == 'l') format++;
        place = va_arg(places, int *);
        if (*format == 'n') { *place = text - start; continue; }
        if (*format == 'c') {
            if (!*text) break;
            *(char *)place = *text++;
            found++;
            continue;
        }
        if (*format == 'x') base = 16;
        else if (*format != 'd') fatal("small-libc.c: sscanf does not know this format");
        while (*text == ' ') text++;
        if (*text == '-' || *text == '+') minus = *text++ == '-';
        for (; !width || digits < width; digits++, text++) {
            int digit = *text >= '0' && *text <= '9' ? *text - '0' : (*text | 32) >= 'a' && (*text | 32) <= 'f' ? (*text | 32) - 'a' + 10 : 99;
            if (digit >= base) break;
            number = number * base + digit;
        }
        if (!digits) break;
        *place = minus ? -(int)number : (int)number;
        found++;
    }
    va_end(places);
    return found;
}

double atof(const char *text)
{
    double number = 0, step = 1;
    bool minus = *text == '-';
    if (minus) text++;
    while (*text >= '0' && *text <= '9') number = number * 10 + *text++ - '0';
    if (*text == '.')
        for (text++; *text >= '0' && *text <= '9'; text++) number += (*text - '0') * (step /= 10);
    return minus ? -number : number;
}
