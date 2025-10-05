import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RoomData } from "../data/roomData";
import { toast } from "@/hooks/use-toast";

// ✅ Configurable constants
const API_ENDPOINT = "/.netlify/functions/sendEmail"; // fixed endpoint
const PHONE_REGEX = /^\+?[0-9]{10,13}$/;

// ✅ Validation schema
const formSchema = z
  .object({
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    phoneNumber: z.string().regex(PHONE_REGEX, "Invalid phone number"),
    checkIn: z.date({ required_error: "Check-in date is required" }),
    checkOut: z.date({ required_error: "Check-out date is required" }),
    numberOfGuests: z.number().min(1, "At least 1 guest is required"),
    roomType: z.string().min(1, "Please select a room type"),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });

type FormData = z.infer<typeof formSchema>;

interface BookingFormProps {
  preselectedRoom?: string;
  compact?: boolean;
}

const BookingForm: React.FC<BookingFormProps> = ({ preselectedRoom }) => {
  const [loading, setLoading] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(preselectedRoom || "");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      numberOfGuests: 1,
      roomType: preselectedRoom || "",
    },
  });

  const watchedRoomType = form.watch("roomType");
  const maxGuests = watchedRoomType
    ? RoomData[watchedRoomType]?.maxGuests || 1
    : 1;

  const roomPrice = watchedRoomType ? RoomData[watchedRoomType].price : "";

  // ✅ Submit handler
  const handleSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const bookingData = {
        customerName: data.fullName, // renamed
        email: data.email,
        customerPhone: data.phoneNumber, // renamed
        roomType: data.roomType,
        numberOfGuests: data.numberOfGuests,
        formattedCheckIn: formatISO(data.checkIn), // renamed
        formattedCheckOut: formatISO(data.checkOut), // renamed
        price: roomPrice,
      };

      const res = await fetch(API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      let result: any = {};
      try {
        result = await res.json();
      } catch {
        // avoid crash if response has no JSON
        result = {};
      }

      if (res.ok) {
        toast({
          title: "Booking Successful",
          description: `Thank you ${bookingData.customerName}! Your booking for ${bookingData.roomType} (${roomPrice}) is confirmed.`,
        });
        form.reset();
        setSelectedRoom(preselectedRoom || "");
      } else {
        toast({
          title: "Booking Failed",
          description: result.message || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("❌ Booking submission error:", error);
      toast({
        title: "Booking Failed",
        description: "Unable to submit booking. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-4 sm:space-y-6"
        >
          {/* Full Name */}
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter your full name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="your@email.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Phone Number */}
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="+234 901 234 5678" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Room Type */}
          <FormField
            control={form.control}
            name="roomType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Type</FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val);
                      setSelectedRoom(val);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a room type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(RoomData).map((key) => (
                        <SelectItem key={key} value={key}>
                          {RoomData[key].name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Number of Guests */}
          <FormField
            control={form.control}
            name="numberOfGuests"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Number of Guests</FormLabel>
                <FormControl>
                  <Input type="number" {...field} min={1} max={maxGuests} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Check-in Date */}
          <FormField
            control={form.control}
            name="checkIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Check-In Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value
                        ? field.value.toDateString()
                        : "Select check-in date"}
                      <CalendarIcon className="ml-auto h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Check-out Date */}
          <FormField
            control={form.control}
            name="checkOut"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Check-Out Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value
                        ? field.value.toDateString()
                        : "Select check-out date"}
                      <CalendarIcon className="ml-auto h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date() ||
                        (form.getValues("checkIn") &&
                          date <= form.getValues("checkIn"))
                      }
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Display Selected Room Price */}
          {roomPrice && (
            <div className="text-lg font-semibold text-luxury-gold">
              Price: {roomPrice} per night
            </div>
          )}

          <Button type="submit" className="w-full btn-luxury" disabled={loading}>
            {loading ? "Submitting..." : "Submit Booking Request"}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default BookingForm;
