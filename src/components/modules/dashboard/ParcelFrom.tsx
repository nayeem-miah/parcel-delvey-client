/* eslint-disable @typescript-eslint/no-explicit-any */

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { useAllUserQuery, useUserInfoQuery } from "@/redux/features/auth/authApi"
import { useCreateParcelMutation } from "@/redux/features/parcel/parcelApi"
import type { IUser } from "@/types"
import Loading from "@/utils/Loading"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { motion } from "framer-motion"
import {
    ArrowRight,
    CalendarIcon,
    Check,
    ChevronsUpDown,
    Package,
    Phone,
    Scale,
    Search,
    Tag,
    User
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { z } from "zod"

const formSchema = z.object({
    type: z.string().min(2, "Type must be at least 2 characters"),
    weight: z.string().min(1, "Weight is required").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
        message: "Weight must be a positive number",
    }),
    senderPhone: z.string().min(5, "Valid phone number is required"),
    receiver: z.string().min(1, "Please select a receiver"),
    receiverPhone: z.string().min(5, "Valid phone number is required"),
    expectedDeliveryDate: z.date(),
    deliveredAt: z.date(),
})

type FormValues = z.infer<typeof formSchema>

export default function ParcelForm() {
    const [createParcel, { isLoading }] = useCreateParcelMutation();
    const { data: users, isLoading: usersLoading } = useAllUserQuery(undefined);
    const { data: userInfo, isLoading: userLoading } = useUserInfoQuery(undefined);
    const [open, setOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const navigate = useNavigate()

    const receivers = useMemo(() => {
        return users?.data?.filter((user: IUser) => user.role === "RECEIVER") || [];
    }, [users]);

    const filteredReceivers = useMemo(() => {
        if (!searchQuery) return receivers;
        return receivers.filter((user: IUser) =>
            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [receivers, searchQuery]);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            type: "",
            weight: "",
            senderPhone: "",
            receiver: "",
            receiverPhone: "",
            expectedDeliveryDate: undefined,
            deliveredAt: undefined,
        },
        mode: "onChange",
    })

    // Update senderPhone when userInfo is available
    useEffect(() => {
        if (userInfo?.data?.phone) {
            form.setValue("senderPhone", userInfo.data.phone);
        }
    }, [userInfo, form]);

    const onSubmit = async (data: FormValues) => {
        const senderId = userInfo?.data?._id || userInfo?.data?.id;

        if (!senderId) {
            toast.error("User session invalid. Please log in again.");
            return;
        }

        const parcelData = {
            sender: senderId,
            ...data,
            weight: Number(data.weight),
        }

        try {
            const res = await createParcel(parcelData).unwrap();
            if (res.success) {
                toast.success(res.message)
                navigate("/sender/my-parcel")
            }
        } catch (error: any) {
            toast.error(error?.data?.message || "Something went wrong")
        }
    }

    if (usersLoading || userLoading || isLoading) return <Loading />

    return (
        <div className="min-h-screen py-12 px-4 bg-linear-to-br from-background via-background/95 to-rose-500/5">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-3xl mx-auto"
            >
                <Card className="relative overflow-hidden shadow-2xl border-white/10 bg-card/60 backdrop-blur-xl rounded-3xl">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-linear-to-r from-rose-500 to-rose-600" />

                    <CardHeader className="text-center pt-10 pb-6">
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="flex items-center justify-center mb-4"
                        >
                            <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/20">
                                <Package className="h-10 w-10" />
                            </div>
                        </motion.div>
                        <CardTitle className="text-3xl font-extrabold tracking-tight">
                            Create New Parcel
                        </CardTitle>
                        <CardDescription className="text-muted-foreground max-w-sm mx-auto mt-2 text-base">
                            Fill in the details below to register a new shipment in our system.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-8 md:p-10">
                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-8"
                            >
                                <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                                    {/* type */}
                                    <FormField
                                        control={form.control}
                                        name="type"
                                        render={({ field }) => (
                                            <FormItem className="space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <Tag className="w-4 h-4 text-rose-500" />
                                                    Parcel Type
                                                </FormLabel>
                                                <FormControl>
                                                    <div className="relative group">
                                                        <Input
                                                            type="text"
                                                            placeholder="e.g. Electronics, Clothing"
                                                            className="bg-background/50 border-white/10 focus:border-rose-500/50 focus:ring-rose-500/20 h-11 pl-4 transition-all"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />
                                    {/* Weight */}
                                    <FormField
                                        control={form.control}
                                        name="weight"
                                        render={({ field }) => (
                                            <FormItem className="space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <Scale className="w-4 h-4 text-rose-500" />
                                                    Weight (kg)
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        placeholder="0.00"
                                                        className="bg-background/50 border-white/10 focus:border-rose-500/50 focus:ring-rose-500/20 h-11 pl-4 transition-all"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Sender Phone */}
                                    <FormField
                                        control={form.control}
                                        name="senderPhone"
                                        render={({ field }) => (
                                            <FormItem className="space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <Phone className="w-4 h-4 text-rose-500" />
                                                    Sender Phone
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="+1 (000) 000-0000"
                                                        className="bg-background/50 border-white/10 focus:border-rose-500/50 focus:ring-rose-500/20 h-11 pl-4 transition-all"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Receiver (Searchable Combobox) */}
                                    <FormField
                                        control={form.control}
                                        name="receiver"
                                        render={({ field }) => (
                                            <FormItem className="space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <User className="w-4 h-4 text-rose-500" />
                                                    Receiver
                                                </FormLabel>
                                                <Popover open={open} onOpenChange={setOpen}>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button
                                                                variant="outline"
                                                                role="combobox"
                                                                className={cn(
                                                                    "w-full justify-between h-11 bg-background/50 border-white/10 hover:bg-background/80 text-left font-normal transition-all",
                                                                    !field.value && "text-muted-foreground"
                                                                )}
                                                            >
                                                                {field.value
                                                                    ? receivers.find((u: IUser) => (u._id || (u as any).id) === field.value)?.email
                                                                    : "Search receiver email..."}
                                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 border-white/10 shadow-2xl" align="start">
                                                        <div className="flex items-center border-b px-3 bg-muted/30">
                                                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                                                            <input
                                                                className="flex h-11 w-full bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                                                placeholder="Type to search..."
                                                                value={searchQuery}
                                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="max-h-[300px] overflow-y-auto p-1 custom-scrollbar">
                                                            {filteredReceivers.length === 0 ? (
                                                                <div className="py-6 text-center text-sm text-muted-foreground">
                                                                    No receiver found.
                                                                </div>
                                                            ) : (
                                                                filteredReceivers.map((user: IUser) => (
                                                                    <div
                                                                        key={user._id}
                                                                        className={cn(
                                                                            "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-2.5 text-sm outline-hidden transition-colors hover:bg-rose-500 hover:text-white",
                                                                            field.value === user._id && "bg-rose-500/10 text-rose-500"
                                                                        )}
                                                                        onClick={() => {
                                                                            const userId = user._id || (user as any).id;
                                                                            if (userId) {
                                                                                field.onChange(userId)
                                                                                form.setValue("receiverPhone", user.phone || "", { shouldValidate: true })
                                                                                setSearchQuery("")
                                                                                setOpen(false)
                                                                            } else {
                                                                                console.error("User missing ID:", user);
                                                                                toast.error("User data missing ID. Contact support.")
                                                                            }
                                                                        }}
                                                                    >
                                                                        <div className="flex flex-col">
                                                                            <span className="font-medium">{user.name}</span>
                                                                            <span className="text-xs opacity-70">{user.email}</span>
                                                                        </div>
                                                                        {field.value === user._id && (
                                                                            <Check className="ml-auto h-4 w-4" />
                                                                        )}
                                                                    </div>
                                                                ))
                                                            )}
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Receiver Phone */}
                                    <FormField
                                        control={form.control}
                                        name="receiverPhone"
                                        render={({ field }) => (
                                            <FormItem className="space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <Phone className="w-4 h-4 text-rose-500" />
                                                    Receiver Phone
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="+1 (000) 000-0000"
                                                        className="bg-background/50 border-white/10 focus:border-rose-500/50 focus:ring-rose-500/20 h-11 pl-4 transition-all"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Expected Delivery Date */}
                                    <FormField
                                        control={form.control}
                                        name="expectedDeliveryDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <CalendarIcon className="w-4 h-4 text-rose-500" />
                                                    Expected Delivery Date
                                                </FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button
                                                                variant="outline"
                                                                className={cn(
                                                                    "w-full h-11 pl-4 text-left font-normal bg-background/50 border-white/10 hover:bg-background/80 transition-all",
                                                                    !field.value && "text-muted-foreground"
                                                                )}
                                                            >
                                                                {field.value ? (
                                                                    format(field.value, "PPP")
                                                                ) : (
                                                                    <span>Pick a date</span>
                                                                )}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0 border-white/10 shadow-2xl" align="start">
                                                        <Calendar
                                                            mode="single"
                                                            selected={field.value}
                                                            onSelect={field.onChange}
                                                            disabled={(date) =>
                                                                date < new Date(new Date().setHours(0, 0, 0, 0))
                                                            }
                                                            initialFocus
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Delivered At */}
                                    <FormField
                                        control={form.control}
                                        name="deliveredAt"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col space-y-2">
                                                <FormLabel className="text-sm font-semibold flex items-center gap-2">
                                                    <Check className="w-4 h-4 text-rose-500" />
                                                    Delivered At
                                                </FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button
                                                                variant="outline"
                                                                className={cn(
                                                                    "w-full h-11 pl-4 text-left font-normal bg-background/50 border-white/10 hover:bg-background/80 transition-all",
                                                                    !field.value && "text-muted-foreground"
                                                                )}
                                                            >
                                                                {field.value ? (
                                                                    format(field.value, "PPP")
                                                                ) : (
                                                                    <span>Pick a date</span>
                                                                )}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0 border-white/10 shadow-2xl" align="start">
                                                        <Calendar
                                                            mode="single"
                                                            selected={field.value}
                                                            onSelect={field.onChange}
                                                            disabled={(date) =>
                                                                date < new Date(new Date().setHours(0, 0, 0, 0))
                                                            }
                                                            initialFocus
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage className="text-xs" />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <motion.div
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                >
                                    <Button
                                        type="submit"
                                        className="w-full h-12 text-base font-bold bg-linear-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 shadow-xl shadow-rose-500/20 group"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Processing..." : "Submit Parcel"}
                                        <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                </motion.div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    )
}
